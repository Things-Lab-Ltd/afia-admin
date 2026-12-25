"use client";

import { useState } from "react";
import { CheckCircle2, Gavel, Phone, Send, Undo2 } from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import { formatDateTime, koboToNaira, localPhone, money, nairaToKobo, telUrl } from "@/lib/format";
import type { Dispute, DisputeOutcome } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Display";
import { Field, MoneyInput, Select, Textarea } from "@/components/ui/Field";
import { Sheet } from "@/components/ui/Sheet";

export const REASON_LABEL: Record<Dispute["reason"], string> = {
  NOT_RECEIVED: "Didn't receive it",
  NOT_AS_DESCRIBED: "Not as described",
  DAMAGED: "Arrived damaged",
  WRONG_ITEM: "Wrong item",
  OTHER: "Other problem",
};
export const STATUS_LABEL: Record<Dispute["status"], string> = {
  OPEN: "Waiting for the shop",
  SELLER_REPLIED: "Shop replied",
  ESCALATED: "Afia is deciding",
  RESOLVED: "Closed",
};
const OUTCOME_LABEL: Record<DisputeOutcome, string> = {
  REFUND: "Full refund",
  PARTIAL_REFUND: "Part refund",
  REPLACEMENT: "Replacement",
  REJECTED: "No refund",
  WITHDRAWN: "Withdrawn",
};
const WHO = { BUYER: "Buyer", SELLER: "Shop", ADMIN: "Afia" } as const;

export const statusTone = (s: Dispute["status"]) => (s === "RESOLVED" ? "stone" : s === "ESCALATED" ? "amber" : s === "OPEN" ? "red" : "blue");

// One problem, as a conversation, for whichever side is looking. `path` is that side's API address.
export default function DisputeThread({ dispute, side, path, onChange }: { dispute: Dispute; side: "BUYER" | "SELLER" | "ADMIN"; path: string; onChange: (d: Dispute) => void }) {
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [resolving, setResolving] = useState(false);
  const closed = dispute.status === "RESOLVED";

  const run = async (key: string, sub: string, payload?: object) => {
    setBusy(key);
    setError(null);
    try {
      const { dispute: d } = await api<{ dispute: Dispute }>(`${path}/${sub}`, { method: "POST", auth: true, body: payload ?? {} });
      onChange(d);
      return true;
    } catch (err) {
      setError(errorMessage(err));
      return false;
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-4">
      <section className="space-y-2 rounded-[24px] bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={statusTone(dispute.status)}>{STATUS_LABEL[dispute.status]}</Badge>
          <span className="text-sm font-semibold">{REASON_LABEL[dispute.reason]}</span>
        </div>
        <p className="text-sm text-stone-600">
          {side === "BUYER" ? dispute.shop.name : dispute.order.customerName ?? "Buyer"} · Order {dispute.order.number} · {money(dispute.order.paidKobo)} paid
          {dispute.order.paidOnline ? " online" : ""}
        </p>
        <ul className="text-sm text-stone-700">
          {dispute.order.items.map((i, n) => <li key={n}>{i.quantity} × {i.description}</li>)}
        </ul>
        {side === "BUYER" ? (
          <a href={telUrl(dispute.shop.phone)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700"><Phone className="size-4" /> Call the shop</a>
        ) : (
          dispute.order.customerPhone && <a href={telUrl(dispute.order.customerPhone)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700"><Phone className="size-4" /> Call the buyer · {localPhone(dispute.order.customerPhone)}</a>
        )}
        {closed && dispute.outcome && (
          <p className="flex items-center gap-2 rounded-2xl bg-stone-50 p-3 text-sm font-semibold">
            <CheckCircle2 className="size-4 text-brand-600" /> {OUTCOME_LABEL[dispute.outcome]}
            {dispute.refundKobo ? ` · ${money(dispute.refundKobo)}` : ""}
          </p>
        )}
        {dispute.refunds.map((r, n) => (
          <p key={n} className="text-xs text-stone-500">
            Refund {money(r.amountKobo)}: {r.status === "PROCESSED" ? "sent back to the buyer's card/account" : r.status === "PENDING" ? "on its way" : "failed — Afia will follow up"}
          </p>
        ))}
      </section>

      <ol className="space-y-2">
        {dispute.messages.map((m) => {
          const own = m.role === side;
          return (
            <li key={m.id} className={`flex ${own ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${own ? "bg-brand-600 text-white" : m.role === "ADMIN" ? "bg-amber-50 ring-1 ring-amber-200" : "bg-white shadow-sm"}`}>
                <p className={`text-xs font-semibold ${own ? "text-white/80" : "text-stone-500"}`}>{WHO[m.role]} · {formatDateTime(m.createdAt)}</p>
                <p className="whitespace-pre-wrap">{m.body}</p>
              </div>
            </li>
          );
        })}
      </ol>

      {error && <p className="rounded-2xl bg-red-50 p-3 text-sm font-medium text-red-800">{error}</p>}
      {!closed && (
        <div className="space-y-2">
          <div className="flex gap-2">
            <Textarea rows={2} maxLength={2000} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write a message" />
            <Button aria-label="Send" icon={<Send className="size-4.5" />} loading={busy === "msg"} disabled={!body.trim()} onClick={async () => (await run("msg", "messages", { body: body.trim() })) && setBody("")} />
          </div>
          <div className="flex flex-wrap gap-2">
            {side !== "ADMIN" && dispute.status !== "ESCALATED" && (
              <Button variant="secondary" icon={<Gavel className="size-4" />} loading={busy === "esc"} onClick={() => run("esc", "escalate")}>
                Ask Afia to decide
              </Button>
            )}
            {side !== "BUYER" && (
              <Button variant="secondary" icon={<CheckCircle2 className="size-4" />} onClick={() => setResolving(true)}>
                {side === "ADMIN" ? "Decide" : "Put it right"}
              </Button>
            )}
            {side === "BUYER" && (
              <Button variant="ghost" icon={<Undo2 className="size-4" />} loading={busy === "wd"} onClick={() => window.confirm("Close this problem? You can't reopen it.") && run("wd", "withdraw")}>
                It&apos;s sorted, close it
              </Button>
            )}
          </div>
        </div>
      )}
      {side !== "BUYER" && (
        <ResolveSheet open={resolving} onClose={() => setResolving(false)} dispute={dispute} admin={side === "ADMIN"} busy={busy === "res"} onResolve={async (p) => (await run("res", "resolve", p)) && setResolving(false)} />
      )}
    </div>
  );
}

function ResolveSheet({ open, onClose, dispute, admin, busy, onResolve }: { open: boolean; onClose: () => void; dispute: Dispute; admin: boolean; busy: boolean; onResolve: (p: object) => void }) {
  const [outcome, setOutcome] = useState<DisputeOutcome>("REFUND");
  const [amount, setAmount] = useState(koboToNaira(Math.round(dispute.order.paidKobo / 2)));
  const [note, setNote] = useState("");
  const options: DisputeOutcome[] = admin ? ["REFUND", "PARTIAL_REFUND", "REPLACEMENT", "REJECTED"] : ["REFUND", "PARTIAL_REFUND", "REPLACEMENT"];
  const refund = outcome === "REFUND" ? dispute.order.paidKobo : outcome === "PARTIAL_REFUND" ? nairaToKobo(amount) : 0;
  return (
    <Sheet open={open} onClose={onClose} title={admin ? "Decide this problem" : "Put it right"}>
      <div className="space-y-4">
        <Field label="Outcome">
          <Select value={outcome} onChange={(e) => setOutcome(e.target.value as DisputeOutcome)}>
            {options.map((o) => <option key={o} value={o}>{OUTCOME_LABEL[o]}</option>)}
          </Select>
        </Field>
        {outcome === "PARTIAL_REFUND" && (
          <Field label="Refund amount" hint={`Less than the ${money(dispute.order.paidKobo)} paid`}>
            <MoneyInput value={amount} onChange={(e) => setAmount(e.target.value)} />
          </Field>
        )}
        <Field label="Note" optional>
          <Textarea rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
        {refund > 0 && (
          <p className="rounded-2xl bg-amber-50 p-3 text-sm text-amber-900">
            {dispute.order.paidOnline ? `${money(refund)} goes back to the buyer's card or account.` : `The buyer paid the shop directly, so the shop refunds ${money(refund)} itself.`}
          </p>
        )}
        <Button
          className="w-full"
          loading={busy}
          disabled={outcome === "PARTIAL_REFUND" && !(refund > 0 && refund < dispute.order.paidKobo)}
          onClick={() => onResolve({ outcome, ...(outcome === "PARTIAL_REFUND" && { refundKobo: refund }), ...(note.trim() && { note: note.trim() }) })}
        >
          Close the problem
        </Button>
      </div>
    </Sheet>
  );
}
