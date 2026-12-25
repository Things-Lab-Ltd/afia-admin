"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Flag, Gavel, ShieldAlert } from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import { formatDate, formatDateTime, localPhone, money } from "@/lib/format";
import type { Dispute, VendorReport } from "@/lib/types";
import { REASON_LABEL, STATUS_LABEL, statusTone } from "@/components/trust/DisputeThread";
import { Button } from "@/components/ui/Button";
import { Badge, Card, EmptyState, Skeleton } from "@/components/ui/Display";
import { Segmented } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";

type Tab = "disputes" | "reports" | "kyc";
type PendingKyc = { id: string; name: string; slug: string; status: string; owner: { name: string | null; phone: string | null; email: string | null }; kycChecks: { kind: string; idLast4: string; nameOnRecord: string | null; failureReason: string | null; createdAt: string }[] };

// Afia's trust desk: problems buyers asked Afia to decide, vendor reports, ID checks waiting.
export default function TrustDesk() {
  const [tab, setTab] = useState<Tab>("disputes");
  // Links from the overview open a tab: /trust?tab=reports
  useEffect(() => {
    const t = new URLSearchParams(location.search).get("tab");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from the address
    if (t === "reports" || t === "kyc") setTab(t);
  }, []);
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold">Problems & reports</h1>
      <Segmented value={tab} onChange={setTab} options={[{ value: "disputes", label: "Problems to decide" }, { value: "reports", label: "Vendor reports" }, { value: "kyc", label: "ID checks" }]} className="max-w-xl" />
      {tab === "disputes" && <Disputes />}
      {tab === "reports" && <Reports />}
      {tab === "kyc" && <Kyc />}
    </div>
  );
}

function Disputes() {
  const [rows, setRows] = useState<Dispute[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    api<{ disputes: Dispute[] }>("/api/admin/disputes?status=ESCALATED", { auth: true }).then((d) => setRows(d.disputes)).catch((err) => setError(errorMessage(err)));
  }, []);
  if (error) return <p className="text-red-700">{error}</p>;
  if (!rows) return <Skeleton className="h-40" />;
  if (!rows.length) return <EmptyState icon={<Gavel className="size-7" />} title="Nothing to decide" body="Problems show here when a buyer or shop asks Afia to decide." />;
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {rows.map((d) => (
        <Link key={d.id} href={`/trust/disputes/${d.id}`}>
          <Card className="space-y-1 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate font-semibold">{d.shop.name} · {d.order.number}</p>
              <Badge tone={statusTone(d.status)}>{STATUS_LABEL[d.status]}</Badge>
            </div>
            <p className="text-sm text-stone-500">{REASON_LABEL[d.reason]} · {money(d.order.paidKobo)} paid{d.order.paidOnline ? " online" : ""} · since {formatDate(d.escalatedAt ?? d.createdAt)}</p>
          </Card>
        </Link>
      ))}
    </div>
  );
}

function Reports() {
  const toast = useToast();
  const [rows, setRows] = useState<VendorReport[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(() => {
    api<{ reports: VendorReport[] }>("/api/admin/reports", { auth: true }).then((d) => setRows(d.reports)).catch((err) => setError(errorMessage(err)));
  }, []);
  useEffect(load, [load]);
  const close = async (r: VendorReport, status: "REVIEWED" | "DISMISSED") => {
    const note = window.prompt(status === "REVIEWED" ? "What did you do? (kept for the team)" : "Why dismiss it? (kept for the team)") ?? undefined;
    try {
      await api(`/api/admin/reports/${r.id}`, { method: "POST", auth: true, body: { status, ...(note?.trim() && { note: note.trim() }) } });
      toast(status === "REVIEWED" ? "Marked reviewed" : "Dismissed");
      load();
    } catch (err) {
      toast(errorMessage(err), "error");
    }
  };
  if (error) return <p className="text-red-700">{error}</p>;
  if (!rows) return <Skeleton className="h-40" />;
  if (!rows.length) return <EmptyState icon={<Flag className="size-7" />} title="No open reports" body="Buyers report shops from the bottom of a store page." />;
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {rows.map((r) => (
        <Card key={r.id} className="space-y-2 p-4">
          <div className="flex items-center justify-between gap-2">
            <Link href={`/shops/${r.shop.id}`} className="truncate font-semibold text-brand-800">{r.shop.name}</Link>
            {r.shop.reportCount > 1 && <Badge tone="red">{r.shop.reportCount} reports</Badge>}
          </div>
          <p className="text-sm font-semibold">{r.reason.replace(/_/g, " ").toLowerCase()}</p>
          {r.details && <p className="text-sm text-stone-700">{r.details}</p>}
          <p className="text-xs text-stone-400">{r.user ? `${r.user.name ?? "Buyer"} · ${localPhone(r.user.phone)}` : "Deleted account"} · {formatDateTime(r.createdAt)}</p>
          <div className="flex gap-2">
            <Button size="sm" onClick={() => close(r, "REVIEWED")}>Reviewed</Button>
            <Button size="sm" variant="ghost" onClick={() => close(r, "DISMISSED")}>Dismiss</Button>
          </div>
        </Card>
      ))}
    </div>
  );
}

function Kyc() {
  const [rows, setRows] = useState<PendingKyc[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    api<{ shops: PendingKyc[] }>("/api/admin/kyc", { auth: true }).then((d) => setRows(d.shops)).catch((err) => setError(errorMessage(err)));
  }, []);
  if (error) return <p className="text-red-700">{error}</p>;
  if (!rows) return <Skeleton className="h-40" />;
  if (!rows.length) return <EmptyState icon={<ShieldAlert className="size-7" />} title="No ID checks waiting" body="Sellers asking to be verified come here, and any ID already used by a suspended shop." />;
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {rows.map((s) => (
        <Link key={s.id} href={`/shops/${s.id}`}>
          <Card className="space-y-1 p-4">
            <p className="font-semibold">{s.name}</p>
            <p className="text-sm text-stone-500">
              Owner {s.owner.name ?? "—"}
              {s.owner.phone && ` · ${localPhone(s.owner.phone)}`}
              {s.owner.email && ` · ${s.owner.email}`}
            </p>
            {s.kycChecks[0] && <p className="text-sm">{s.kycChecks[0].kind} ····{s.kycChecks[0].idLast4}{s.kycChecks[0].nameOnRecord ? ` · ${s.kycChecks[0].nameOnRecord}` : ""}</p>}
          </Card>
        </Link>
      ))}
    </div>
  );
}
