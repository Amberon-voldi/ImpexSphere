import { useState } from "react";
import { Button, Field, H1, Notice, P, Screen } from "@/components/ui";
import { api } from "@/lib/api";

export default function ForgotScreen() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok?: string; error?: string } | null>(null);
  const submit = async () => {
    setBusy(true);
    try {
      const r = await api<{ ok: string }>("/api/m/auth/forgot", { body: { email: email.trim() } });
      setMsg({ ok: r.ok });
    } catch (e) {
      setMsg({ error: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };
  return (
    <Screen>
      <H1>Reset your password</H1>
      <P muted style={{ marginBottom: 20 }}>We&apos;ll email you a link to choose a new password.</P>
      {msg && <Notice tone={msg.ok ? "ok" : "error"}>{msg.ok ?? msg.error}</Notice>}
      <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
      <Button title="Send reset link" onPress={submit} loading={busy} disabled={!email} />
    </Screen>
  );
}
