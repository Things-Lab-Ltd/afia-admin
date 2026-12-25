"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { errorMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import Logo from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Display";
import { Field, Input } from "@/components/ui/Field";
import { api } from "@/lib/api";

// Afia team sign-in: email and password, or a code sent to the email. Same accounts as the main app.
export default function LoginPage() {
  const router = useRouter();
  const { user, loading, signIn, logout } = useAuth();
  const [mode, setMode] = useState<"password" | "code">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.role === "ADMIN") router.replace("/");
  }, [user, router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (mode === "code" && !codeSent) {
        await api("/api/auth/email/code", { method: "POST", body: { email } });
        setCodeSent(true);
        return;
      }
      const u = mode === "password" ? await signIn("/api/auth/password/login", { email, password }) : await signIn("/api/auth/email/verify", { email, code });
      if (u.role !== "ADMIN") {
        await logout();
        setError("This account isn't on the Afia team.");
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-dvh items-center justify-center bg-ink p-4">
      <Card className="w-full max-w-sm space-y-5 p-6">
        <div>
          <p className="flex items-center gap-2 text-2xl">
            <Logo />
            <span className="rounded-md bg-ink px-1.5 py-0.5 text-xs font-bold uppercase tracking-wide text-white">Admin</span>
          </p>
          <p className="mt-1 text-sm text-stone-500">For the Afia team only.</p>
        </div>
        {loading ? null : (
          <form onSubmit={submit} className="space-y-4">
            <Field label="Email" htmlFor="email">
              <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </Field>
            {mode === "password" ? (
              <Field label="Password" htmlFor="password">
                <Input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
              </Field>
            ) : (
              codeSent && (
                <Field label="Code from your email" htmlFor="code">
                  <Input id="code" inputMode="numeric" autoComplete="one-time-code" required value={code} onChange={(e) => setCode(e.target.value)} />
                </Field>
              )
            )}
            {error && <p className="rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <Button type="submit" className="w-full" size="lg" loading={busy}>
              {mode === "code" && !codeSent ? "Send me a code" : "Sign in"}
            </Button>
            <button
              type="button"
              className="w-full text-center text-sm font-semibold text-brand-700"
              onClick={() => {
                setMode(mode === "password" ? "code" : "password");
                setCodeSent(false);
                setError(null);
              }}
            >
              {mode === "password" ? "Email me a code instead" : "Use my password instead"}
            </button>
          </form>
        )}
      </Card>
    </main>
  );
}
