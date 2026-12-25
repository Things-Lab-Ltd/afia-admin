"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import type { Dispute } from "@/lib/types";
import DisputeThread from "@/components/trust/DisputeThread";
import { Skeleton } from "@/components/ui/Display";

export default function AdminDisputePage() {
  const { id } = useParams<{ id: string }>();
  const [dispute, setDispute] = useState<Dispute | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    api<{ dispute: Dispute }>(`/api/admin/disputes/${id}`, { auth: true }).then((d) => setDispute(d.dispute)).catch((err) => setError(errorMessage(err)));
  }, [id]);
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link href="/trust" className="inline-flex items-center gap-1 text-sm font-semibold text-stone-600 hover:text-ink">
        <ArrowLeft className="size-4" /> Back
      </Link>
      <h1 className="text-2xl font-bold">{dispute ? `${dispute.shop.name} · ${dispute.order.number}` : "Problem"}</h1>
      {error ? <p className="text-red-700">{error}</p> : !dispute ? <Skeleton className="h-80" /> : <DisputeThread dispute={dispute} side="ADMIN" path={`/api/admin/disputes/${dispute.id}`} onChange={setDispute} />}
    </div>
  );
}
