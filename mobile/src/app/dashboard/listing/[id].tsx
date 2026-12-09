import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Button, Choice, Field, Notice, P, Screen } from "@/components/ui";
import { api } from "@/lib/api";
import { invalidate } from "@/lib/query";
import type { ListingStatus } from "@/lib/types";

const STATUSES = [
  { value: "active", label: "Active" },
  { value: "paused", label: "Paused" },
  { value: "sold_out", label: "Sold out" },
  { value: "draft", label: "Draft" },
] as const;

/** Quick price / stock / status update for one of the supplier's listings. */
export default function QuickEditScreen() {
  const p = useLocalSearchParams<{ id: string; title: string; price: string; stock: string; status: ListingStatus }>();
  const [price, setPrice] = useState(p.price ?? "");
  const [stock, setStock] = useState(p.stock ?? "");
  const [status, setStatus] = useState<ListingStatus>(p.status ?? "active");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      await api(`/api/m/dashboard/listings/${p.id}`, { method: "PATCH", body: { price, stock, status } });
      invalidate("/api/m/dashboard", "/api/m/listings", "/api/m/home");
      router.back();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <P muted style={{ marginBottom: 16 }}>{p.title}</P>
      {error && <Notice tone="error">{error}</Notice>}
      <Field label="Price (₹/kg)" value={price} onChangeText={setPrice} keyboardType="decimal-pad" hint="Buyers with a price alert at or above this price get an email." />
      <Field label="Stock (kg)" value={stock} onChangeText={setStock} keyboardType="number-pad" hint="Setting stock to 0 marks an active listing as sold out." />
      <Choice label="Status" options={STATUSES} value={status} onChange={setStatus} />
      <Button title="Save" onPress={save} loading={busy} />
    </Screen>
  );
}
