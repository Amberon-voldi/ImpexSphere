import { router, Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, ScrollView, Switch, Text, View } from "react-native";
import { Button, Chip, Choice, ErrorState, Field, H2, Ionicons, Loading, Notice, P, Row, s, Screen } from "@/components/ui";
import { api } from "@/lib/api";
import { inr, usdMt } from "@/lib/format";
import { invalidate, useApi } from "@/lib/query";
import { colors, mono } from "@/lib/theme";
import type { ListingStatus } from "@/lib/types";

type FormOptions = {
  categories: { slug: string; name: string; hue: string; group: string }[];
  incoterms: string[];
  specTemplates: Record<string, [string, string][]>;
};

type Editable = {
  id?: string;
  slug?: string;
  title: string;
  category: string;
  form: string;
  origin: string;
  variety: string;
  grade: string;
  summary: string;
  price: string;
  moq: string;
  stock: string;
  leadTime: string;
  packing: string;
  incoterms: string[];
  certifications: string;
  labReport: boolean;
  status: ListingStatus;
  specs: { k: string; v: string; hint?: string }[];
};

const STATUSES: { value: ListingStatus; label: string; hint: string }[] = [
  { value: "active", label: "Active", hint: "Live on the marketplace once your company is approved." },
  { value: "draft", label: "Draft", hint: "Only you can see it." },
  { value: "paused", label: "Paused", hint: "Hidden for now; buyers can't request quotes." },
  { value: "sold_out", label: "Sold out", hint: "Shown as sold out." },
];

const blank: Editable = {
  title: "", category: "", form: "", origin: "", variety: "", grade: "", summary: "", price: "", moq: "1000", stock: "",
  leadTime: "14", packing: "", incoterms: ["FOB"], certifications: "", labReport: false, status: "active", specs: [],
};

type Loaded = Omit<Editable, "price" | "moq" | "stock" | "leadTime" | "certifications" | "specs" | "variety" | "grade"> & {
  price: number; moq: number; stock: number; leadTime: number; certifications: string[]; specs: [string, string][]; variety: string | null; grade: string | null;
};

const toEditable = (l: Loaded): Editable => ({
  ...l,
  variety: l.variety ?? "",
  grade: l.grade ?? "",
  price: String(l.price),
  moq: String(l.moq),
  stock: String(l.stock),
  leadTime: String(l.leadTime),
  certifications: l.certifications.join(", "),
  specs: l.specs.map(([k, v]) => ({ k, v })),
});

/** Create or edit a listing: the website's listing editor, on the phone. */
export default function ListingEditor() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const opts = useApi<FormOptions>("/api/m/dashboard/form");
  const existing = useApi<{ listing: Loaded }>(id ? `/api/m/dashboard/listings/${id}` : null);
  if (opts.isLoading || (id && existing.isLoading)) return <Loading />;
  if (opts.error || !opts.data) return <ErrorState error={opts.error} onRetry={opts.refresh} />;
  if (id && (existing.error || !existing.data)) return <ErrorState error={existing.error} onRetry={existing.refresh} />;
  return <EditorForm id={id} opts={opts.data} initial={existing.data ? toEditable(existing.data.listing) : blank} />;
}

function EditorForm({ id, opts, initial }: { id?: string; opts: FormOptions; initial: Editable }) {
  const [f, setF] = useState<Editable>(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof Editable>(k: K) => (v: Editable[K]) => setF({ ...f, [k]: v });
  const pickCategory = (slug: string) => {
    // Suggest the category's usual specification rows when none are filled in yet.
    const filled = f.specs.some((r) => r.k && r.v);
    const tmpl = opts.specTemplates[slug] ?? [];
    setF({ ...f, category: slug, specs: filled ? f.specs : tmpl.map(([k, hint]) => ({ k, v: "", hint })) });
  };
  const setSpec = (i: number, k: string, v: string) => setF({ ...f, specs: f.specs.map((r, j) => (j === i ? { ...r, k, v } : r)) });
  const price = Number(f.price.replace(/,/g, ""));

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      const payload = {
        ...f,
        specs: f.specs.filter((r) => r.k.trim() && r.v.trim()).map((r) => [r.k.trim(), r.v.trim()]),
      };
      await api(id ? `/api/m/dashboard/listings/${id}` : "/api/m/dashboard/listings", { method: id ? "PUT" : "POST", body: payload });
      invalidate("/api/m/dashboard", "/api/m/listings", "/api/m/home", "/api/search");
      router.back();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const remove = () =>
    Alert.alert("Delete this listing?", "It disappears from the marketplace. Quote requests already received are kept.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await api(`/api/m/dashboard/listings/${id}`, { method: "DELETE" });
            invalidate("/api/m/dashboard", "/api/m/listings", "/api/m/home", "/api/search");
            router.back();
          } catch (e) {
            setError((e as Error).message);
          }
        },
      },
    ]);

  return (
    <Screen>
      <Stack.Screen options={{ title: id ? "Edit listing" : "New listing" }} />
      {error && <Notice tone="error">{error}</Notice>}

      <H2 style={{ marginBottom: 12, fontSize: 17 }}>The lot</H2>
      <Field label="Title" value={f.title} onChangeText={set("title")} maxLength={140} placeholder="e.g. Salem Finger Turmeric, 3.5% curcumin" />
      <Text style={s.label}>Category</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginBottom: 14 }}>
        {opts.categories.map((c) => (
          <Chip key={c.slug} label={c.name} color={c.hue} active={f.category === c.slug} onPress={() => pickCategory(c.slug)} />
        ))}
      </ScrollView>
      <Row gap={10}>
        <Field label="Form" value={f.form} onChangeText={set("form")} placeholder="e.g. Whole, sortex" style={{ flex: 1 }} />
        <Field label="Origin" value={f.origin} onChangeText={set("origin")} placeholder="e.g. Erode" style={{ flex: 1 }} />
      </Row>
      <Row gap={10}>
        <Field label="Variety (optional)" value={f.variety} onChangeText={set("variety")} placeholder="e.g. Teja" style={{ flex: 1 }} />
        <Field label="Grade (optional)" value={f.grade} onChangeText={set("grade")} placeholder="e.g. Europe 99%" style={{ flex: 1 }} />
      </Row>
      <Field label="Summary (optional)" value={f.summary} onChangeText={set("summary")} multiline maxLength={1000} placeholder="What buyers should know about this lot." />

      <H2 style={{ marginTop: 10, marginBottom: 12, fontSize: 17 }}>Price & quantity</H2>
      <View style={[s.card, { marginBottom: 14, alignItems: "center" }]}>
        <Text style={s.fine}>Buyers see</Text>
        <Text style={[{ color: colors.ink, fontSize: 28, fontWeight: "700" }, mono]}>
          {price > 0 ? inr(price) : "₹—"}
          <Text style={{ color: colors.muted, fontSize: 15, fontWeight: "400" }}>/kg</Text>
        </Text>
        {price > 0 && <Text style={[s.fine, mono]}>≈ {usdMt(price)}/MT</Text>}
      </View>
      <Row gap={10}>
        <Field label="Price (₹/kg)" value={f.price} onChangeText={set("price")} keyboardType="decimal-pad" style={{ flex: 1 }} />
        <Field label="Dispatch (days)" value={f.leadTime} onChangeText={set("leadTime")} keyboardType="number-pad" style={{ flex: 1 }} />
      </Row>
      <Row gap={10}>
        <Field label="Minimum order (kg)" value={f.moq} onChangeText={set("moq")} keyboardType="number-pad" style={{ flex: 1 }} />
        <Field label="Stock (kg)" value={f.stock} onChangeText={set("stock")} keyboardType="number-pad" style={{ flex: 1 }} />
      </Row>
      <Field label="Packing (optional)" value={f.packing} onChangeText={set("packing")} placeholder="e.g. 25 kg PP bags" />
      <Text style={s.label}>Incoterms</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
        {opts.incoterms.map((t) => (
          <Chip key={t} label={t} active={f.incoterms.includes(t)} onPress={() => set("incoterms")(f.incoterms.includes(t) ? f.incoterms.filter((x) => x !== t) : [...f.incoterms, t])} />
        ))}
      </View>

      <H2 style={{ marginTop: 10, marginBottom: 4, fontSize: 17 }}>Specification</H2>
      <P muted style={{ fontSize: 13, marginBottom: 10 }}>Rows left empty aren&apos;t saved. Up to 15.</P>
      {f.specs.map((r, i) => (
        <Row key={i} gap={8} style={{ marginBottom: 8 }}>
          <View style={{ flex: 1 }}>
            <Field label="" value={r.k} onChangeText={(k) => setSpec(i, k, r.v)} placeholder="e.g. Moisture" style={{ marginBottom: 0 }} />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="" value={r.v} onChangeText={(v) => setSpec(i, r.k, v)} placeholder={r.hint ?? "e.g. ≤ 10%"} style={{ marginBottom: 0 }} />
          </View>
          <Pressable onPress={() => set("specs")(f.specs.filter((_, j) => j !== i))} hitSlop={8} accessibilityLabel="Remove row">
            <Ionicons name="close-circle-outline" size={22} color={colors.muted} />
          </Pressable>
        </Row>
      ))}
      {f.specs.length < 15 && (
        <Button title="Add row" variant="ghost" small icon="add" style={{ alignSelf: "flex-start", marginBottom: 14 }} onPress={() => set("specs")([...f.specs, { k: "", v: "" }])} />
      )}
      <Field label="Certifications (comma separated)" value={f.certifications} onChangeText={set("certifications")} placeholder="e.g. FSSAI, Spices Board, Organic (NPOP)" />
      <Row style={{ marginBottom: 18 }} gap={12}>
        <Switch value={f.labReport} onValueChange={set("labReport")} trackColor={{ true: colors.gold }} />
        <Text style={{ color: colors.ink2, flex: 1 }}>A lab report is available for this lot</Text>
      </Row>

      <Choice label="Status" options={STATUSES.map(({ value, label }) => ({ value, label }))} value={f.status} onChange={set("status")} />
      <P muted style={{ fontSize: 13, marginTop: -6, marginBottom: 16 }}>{STATUSES.find((x) => x.value === f.status)?.hint}</P>

      <Button title={id ? "Save changes" : "Publish listing"} onPress={save} loading={busy} disabled={!f.title || !f.category || !f.form || !f.origin || !f.price || !f.stock} />
      {id && <Button title="Delete listing" variant="danger" icon="trash-outline" style={{ marginTop: 12 }} onPress={remove} />}
    </Screen>
  );
}
