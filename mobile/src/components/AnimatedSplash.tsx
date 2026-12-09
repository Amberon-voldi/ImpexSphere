import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";
import { Animated, Easing, Image, Platform, StyleSheet, View } from "react-native";
import { colors } from "@/lib/theme";
import { prefersReducedMotion } from "./motion";

// The layers are cut from assets/splash-icon.png on the same 1000×489 canvas,
// so at the native splash's width they sit exactly where the native image was.
const IMPEX = require("../../assets/splash/impex.png");
const SPHERE = require("../../assets/splash/sphere.png");
const DOT = require("../../assets/splash/dot.png");
const W = Platform.OS === "android" ? 180 : 200; // imageWidth in app.json
const H = (W * 489) / 1000;
const DOT_X = 420.5 / 1000; // centre of the gold dot, as a fraction of the canvas
const DOT_Y = 388 / 489;
const DOT_D = (64 / 1000) * W;
const MIN_SHOW = 1300; // ms of animation before leaving, so it reads as intentional

/**
 * Takes over from the native splash with the same picture, brings it to life
 * (the gold dot pulses and sends out rings, a tagline rises), then opens onto
 * the app once `ready`.
 */
export function AnimatedSplash({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const [v] = useState(() => ({
    pulse: new Animated.Value(0),
    ring1: new Animated.Value(0),
    ring2: new Animated.Value(0),
    intro: new Animated.Value(0),
    exit: new Animated.Value(0),
  }));
  const [loaded, setLoaded] = useState(0);
  const [started, setStarted] = useState<number | null>(null);
  const reduce = prefersReducedMotion();

  // Hand over from the native splash once our copy of the picture is on screen.
  useEffect(() => {
    if (started !== null) return;
    const go = () => {
      SplashScreen.hideAsync().catch(() => {});
      setStarted(Date.now());
    };
    if (loaded >= 3) {
      go();
      return;
    }
    const t = setTimeout(go, 900); // don't wait forever on an image
    return () => clearTimeout(t);
  }, [loaded, started]);

  // Idle animation while the app gets ready.
  useEffect(() => {
    if (started === null || reduce) return;
    const ring = (val: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(val, { toValue: 1, duration: 1500, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
          Animated.timing(val, { toValue: 0, duration: 0, useNativeDriver: true }),
        ]),
      );
    const loops = [
      Animated.loop(
        Animated.sequence([
          Animated.timing(v.pulse, { toValue: 1, duration: 520, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.timing(v.pulse, { toValue: 0, duration: 680, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        ]),
      ),
      ring(v.ring1, 0),
      ring(v.ring2, 600),
    ];
    loops.forEach((l) => l.start());
    Animated.timing(v.intro, { toValue: 1, duration: 700, delay: 150, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    return () => loops.forEach((l) => l.stop());
  }, [started, reduce, v]);

  // Leave once the app is ready and the intro has had its moment.
  useEffect(() => {
    if (!ready || started === null) return;
    const wait = reduce ? 0 : Math.max(0, MIN_SHOW - (Date.now() - started));
    const t = setTimeout(() => {
      Animated.timing(v.exit, {
        toValue: 1,
        duration: reduce ? 250 : 720,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: true,
      }).start(() => onDone());
    }, wait);
    return () => clearTimeout(t);
  }, [ready, started, reduce, v, onDone]);

  const onLoad = () => setLoaded((n) => n + 1);
  const wordOut = (dir: number) => ({
    opacity: v.exit.interpolate({ inputRange: [0, 0.55], outputRange: [1, 0], extrapolate: "clamp" }),
    transform: [{ translateY: v.exit.interpolate({ inputRange: [0, 1], outputRange: [0, dir * 36] }) }],
  });
  const ringStyle = (val: Animated.Value) => ({
    opacity: Animated.multiply(
      val.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 0.7, 0] }),
      v.exit.interpolate({ inputRange: [0, 0.3], outputRange: [1, 0], extrapolate: "clamp" }),
    ),
    transform: [{ scale: val.interpolate({ inputRange: [0, 1], outputRange: [1, 6] }) }],
  });

  return (
    <Animated.View
      pointerEvents={ready ? "none" : "auto"}
      accessibilityLabel="ImpexSphere is loading"
      style={[StyleSheet.absoluteFill, styles.root, { opacity: v.exit.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 1, 0] }) }]}
    >
      <View style={{ width: W, height: H }}>
        {/* Rings behind the dot */}
        {[v.ring1, v.ring2].map((r, i) => (
          <Animated.View key={i} style={[styles.ring, ringStyle(r)]} />
        ))}
        <Animated.Image source={IMPEX} onLoad={onLoad} style={[StyleSheet.absoluteFill, { width: W, height: H }, wordOut(-1)]} />
        <Animated.Image source={SPHERE} onLoad={onLoad} style={[StyleSheet.absoluteFill, { width: W, height: H }, wordOut(1)]} />
        {/* The dot breathes, then blooms outward to open the app. */}
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            {
              transformOrigin: `${DOT_X * 100}% ${DOT_Y * 100}%`,
              opacity: v.exit.interpolate({ inputRange: [0, 0.4, 1], outputRange: [1, 0.9, 0] }),
              transform: [
                {
                  scale: Animated.add(
                    v.pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.28] }),
                    v.exit.interpolate({ inputRange: [0, 1], outputRange: [0, 40], easing: Easing.in(Easing.quad) }),
                  ),
                },
              ],
            },
          ]}
        >
          <Image source={DOT} onLoad={onLoad} style={{ width: W, height: H }} />
        </Animated.View>
      </View>

      {/* Gold rule and tagline rise in under the logo. */}
      <Animated.View
        style={{
          position: "absolute",
          top: "50%",
          marginTop: H / 2 + 26,
          alignItems: "center",
          opacity: Animated.multiply(v.intro, v.exit.interpolate({ inputRange: [0, 0.35], outputRange: [1, 0], extrapolate: "clamp" })),
          transform: [{ translateY: v.intro.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }],
        }}
      >
        <Animated.View style={[styles.rule, { transform: [{ scaleX: v.intro }] }]} />
        <Animated.Text style={styles.tagline}>VERIFIED INDIAN COMMODITIES</Animated.Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { backgroundColor: colors.bg, alignItems: "center", justifyContent: "center", zIndex: 1000, elevation: 1000 },
  ring: {
    position: "absolute",
    left: DOT_X * W - DOT_D / 2,
    top: DOT_Y * H - DOT_D / 2,
    width: DOT_D,
    height: DOT_D,
    borderRadius: DOT_D / 2,
    borderWidth: 1.2,
    borderColor: colors.gold,
  },
  rule: { width: 56, height: 2, borderRadius: 1, backgroundColor: colors.gold, marginBottom: 12 },
  tagline: { color: colors.ink2, fontSize: 11, fontWeight: "700", letterSpacing: 3.2 },
});
