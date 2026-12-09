import { Stack } from "expo-router";
import { useState } from "react";
import { Button, Field, H2, Notice, Screen } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export default function SettingsScreen() {
  const { user, reload } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState<"profile" | "password" | null>(null);
  const [msg, setMsg] = useState<{ which: string; ok?: string; error?: string } | null>(null);

  const run = async (which: "profile" | "password", fn: () => Promise<{ ok: string }>) => {
    setBusy(which);
    try {
      const r = await fn();
      setMsg({ which, ok: typeof r.ok === "string" ? r.ok : "Saved." });
    } catch (e) {
      setMsg({ which, error: (e as Error).message });
    } finally {
      setBusy(null);
    }
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: "Profile & password" }} />
      <H2 style={{ marginBottom: 14 }}>Profile</H2>
      {msg?.which === "profile" && <Notice tone={msg.ok ? "ok" : "error"}>{msg.ok ?? msg.error}</Notice>}
      <Field label="Name" value={name} onChangeText={setName} />
      <Field label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      <Button
        title="Save profile"
        loading={busy === "profile"}
        onPress={() =>
          run("profile", async () => {
            const r = await api<{ ok: string }>("/api/m/me", { method: "PATCH", body: { name, phone } });
            await reload();
            return r;
          })
        }
      />

      <H2 style={{ marginTop: 32, marginBottom: 14 }}>Change password</H2>
      {msg?.which === "password" && <Notice tone={msg.ok ? "ok" : "error"}>{msg.ok ?? msg.error}</Notice>}
      <Field label="Current password" value={current} onChangeText={setCurrent} secureTextEntry autoComplete="current-password" />
      <Field label="New password" value={password} onChangeText={setPassword} secureTextEntry autoComplete="new-password" hint="At least 10 characters. Other devices will be signed out." />
      <Button
        title="Change password"
        variant="ghost"
        loading={busy === "password"}
        disabled={!current || !password}
        onPress={() =>
          run("password", async () => {
            const r = await api<{ ok: string }>("/api/m/me/password", { body: { current, password } });
            setCurrent("");
            setPassword("");
            return r;
          })
        }
      />
    </Screen>
  );
}
