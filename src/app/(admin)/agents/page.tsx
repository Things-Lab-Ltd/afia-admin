"use client";

import { useEffect, useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { localPhone, money, nairaToKobo } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { Card, Skeleton } from "@/components/ui/Display";
import { Field, Input, MoneyInput } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";

interface AgentRow { userId: string; name: string | null; phone: string; area: string | null; active: boolean; commissionKobo: number; shops: number; qualified: number; owedKobo: number; paidKobo: number }
interface AreaRow { area: string; shops: number; byAgents: number; active: number }

// Field agents: add, pause, pay commission; and where Afia has shops.
export default function AdminAgentsPage() {
  const toast = useToast();
  const [agents, setAgents] = useState<AgentRow[] | null>(null);
  const [areas, setAreas] = useState<AreaRow[] | null>(null);
  const [form, setForm] = useState({ phone: "", name: "", commission: "2000", area: "" });
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    api<{ agents: AgentRow[] }>("/api/admin/agents", { auth: true }).then((d) => setAgents(d.agents)).catch((err) => setError(errorMessage(err)));
    api<{ areas: AreaRow[] }>("/api/admin/agents/coverage", { auth: true }).then((d) => setAreas(d.areas)).catch(() => {});
  }, []);

  const save = async (body: Record<string, unknown>, key: string) => {
    setBusy(key);
    try {
      const d = await api<{ agents: AgentRow[] }>("/api/admin/agents", { method: "PUT", auth: true, body });
      setAgents(d.agents);
      toast("Saved");
      return true;
    } catch (err) {
      toast(errorMessage(err), "error");
      return false;
    } finally {
      setBusy(null);
    }
  };
  const pay = async (a: AgentRow) => {
    if (!window.confirm(`Mark ${money(a.owedKobo)} as paid to ${a.name || localPhone(a.phone)}? Only after you've paid them.`)) return;
    setBusy(`pay:${a.userId}`);
    try {
      await api(`/api/admin/agents/${a.userId}/pay`, { method: "POST", auth: true });
      setAgents((d) => d!.map((x) => (x.userId === a.userId ? { ...x, paidKobo: x.paidKobo + x.owedKobo, owedKobo: 0 } : x)));
    } catch (err) {
      toast(errorMessage(err), "error");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Field agents</h1>
      <Card className="grid gap-3 p-4 sm:grid-cols-5 sm:items-end">
        <Field label="Phone" htmlFor="a-phone"><Input id="a-phone" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
        <Field label="Name" htmlFor="a-name"><Input id="a-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
        <Field label="Per trading shop" htmlFor="a-comm"><MoneyInput id="a-comm" value={form.commission} onChange={(e) => setForm({ ...form, commission: e.target.value })} /></Field>
        <Field label="Area" htmlFor="a-area"><Input id="a-area" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} placeholder="e.g. Ogbete Main Market" /></Field>
        <Button
          loading={busy === "new"}
          disabled={!form.phone.trim()}
          onClick={async () => {
            const ok = await save({ phone: form.phone, name: form.name.trim() || undefined, commissionKobo: nairaToKobo(form.commission || "0"), area: form.area.trim() || undefined }, "new");
            if (ok) setForm({ phone: "", name: "", commission: form.commission, area: "" });
          }}
        >
          Add or update
        </Button>
      </Card>
      {!agents ? (
        error ? <p className="text-sm text-red-700">{error}</p> : <Skeleton className="h-40" />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-stone-500">
              <tr><th className="p-3">Agent</th><th className="p-3">Area</th><th className="p-3 text-right">Shops</th><th className="p-3 text-right">Trading</th><th className="p-3 text-right">Owed</th><th className="p-3 text-right">Paid</th><th className="p-3" /></tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {agents.map((a) => (
                <tr key={a.userId}>
                  <td className="p-3"><p className="font-semibold">{a.name || "—"}</p><p className="text-xs text-stone-500">{localPhone(a.phone)} · {money(a.commissionKobo)} each</p></td>
                  <td className="p-3">{a.area || "—"}</td>
                  <td className="p-3 text-right tabular">{a.shops}</td>
                  <td className="p-3 text-right tabular">{a.qualified}</td>
                  <td className="p-3 text-right font-semibold tabular">{money(a.owedKobo)}</td>
                  <td className="p-3 text-right tabular">{money(a.paidKobo)}</td>
                  <td className="space-x-2 p-3 text-right whitespace-nowrap">
                    {a.owedKobo > 0 && <Button size="sm" loading={busy === `pay:${a.userId}`} onClick={() => pay(a)}>Mark paid</Button>}
                    <Button size="sm" variant="secondary" loading={busy === a.userId} onClick={() => save({ phone: a.phone, commissionKobo: a.commissionKobo, area: a.area ?? undefined, active: !a.active }, a.userId)}>
                      {a.active ? "Pause" : "Resume"}
                    </Button>
                  </td>
                </tr>
              ))}
              {!agents.length && <tr><td colSpan={7} className="p-6 text-center text-stone-500">No agents yet. Add one above.</td></tr>}
            </tbody>
          </table>
        </Card>
      )}
      <section className="space-y-2">
        <h2 className="text-lg font-bold">Coverage by area</h2>
        <p className="text-sm text-stone-500">Shops on the map per area, how many agents signed up, and how many sold in the last 30 days.</p>
        {!areas ? (
          <Skeleton className="h-40" />
        ) : (
          <Card className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase text-stone-500">
                <tr>
                  <th className="p-3">Area</th>
                  <th className="p-3 text-right">Shops</th>
                  <th className="p-3 text-right">Signed up by agents</th>
                  <th className="p-3 text-right">Selling (30 days)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {areas.map((r) => (
                  <tr key={r.area}>
                    <td className="p-3 font-semibold">{r.area}</td>
                    <td className="p-3 text-right tabular">{r.shops}</td>
                    <td className="p-3 text-right tabular">{r.byAgents}</td>
                    {/* An area where nobody is selling is where agents are needed. */}
                    <td className={`p-3 text-right font-semibold tabular ${r.active ? "text-brand-700" : "text-marigold-700"}`}>{r.active}</td>
                  </tr>
                ))}
                {!areas.length && (
                  <tr>
                    <td colSpan={4} className="p-6 text-center text-stone-500">No shops on the map yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </Card>
        )}
      </section>
    </div>
  );
}
