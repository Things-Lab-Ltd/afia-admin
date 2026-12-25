"use client";

import { storeUrl } from "@/lib/config";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, BadgeCheck, Ban, ExternalLink, RotateCcw, XCircle } from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import { directionsUrl, formatDateTime, localPhone, locationLine, money } from "@/lib/format";
import type { AdminShopDetail as Detail } from "@/lib/types";
import { STATUS_LABEL, STATUS_TONE } from "@/components/admin/AdminShopRow";
import { Button } from "@/components/ui/Button";
import { Avatar, Badge, Card, Skeleton } from "@/components/ui/Display";
import { Field, Textarea } from "@/components/ui/Field";
import { Sheet } from "@/components/ui/Sheet";
import { useToast } from "@/components/ui/Toast";

type Action = "verify" | "reject" | "suspend" | "unsuspend";

const NEEDS_REASON: Record<Action, string | null> = {
  verify: null,
  unsuspend: null,
  reject: "Why didn't it pass? The owner sees this, e.g. “The pin is on the road, not the shop.”",
  suspend: "Why is it suspended? The owner sees this.",
};

export default function AdminShopDetail() {
  const { shopId } = useParams<{ shopId: string }>();
  const toast = useToast();
  const [shop, setShop] = useState<Detail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [action, setAction] = useState<Action | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api<{ shop: Detail }>(`/api/admin/shops/${shopId}`, { auth: true })
      .then((d) => setShop(d.shop))
      .catch((err) => setError(errorMessage(err)));
  }, [shopId]);

  useEffect(load, [load]);

  const run = async (a: Action) => {
    setBusy(true);
    try {
      await api(`/api/admin/shops/${shopId}/${a}`, {
        method: "POST",
        auth: true,
        body: NEEDS_REASON[a] ? { reason } : undefined,
      });
      toast(
        {
          verify: "Verified",
          reject: "Sent back to the owner",
          suspend: "Shop suspended",
          unsuspend: "Suspension lifted",
        }[a],
      );
      setAction(null);
      setReason("");
      load();
    } catch (err) {
      toast(errorMessage(err), "error");
    } finally {
      setBusy(false);
    }
  };

  const start = (a: Action) => (NEEDS_REASON[a] ? setAction(a) : run(a));

  if (error) return <p className="rounded-2xl bg-red-50 p-4 text-red-700">{error}</p>;
  if (!shop) return <Skeleton className="h-96" />;

  const pin = shop.latitude != null && shop.longitude != null ? { lat: shop.latitude, lng: shop.longitude } : null;
  const physical = shop.type === "PHYSICAL";

  return (
    <div className="space-y-5">
      <Link href={shop?.status === "UNVERIFIED" && shop?.type === "PHYSICAL" ? "/queue" : "/shops"} className="inline-flex items-center gap-1 text-sm font-semibold text-stone-600 hover:text-ink">
        <ArrowLeft className="size-4" /> Back
      </Link>

      <div className="flex flex-wrap items-start gap-4">
        <Avatar name={shop.name} src={shop.logoUrl} className="size-16 text-2xl" />
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-bold">{shop.name}</h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-stone-600">
            <Badge tone={STATUS_TONE[shop.status]}>{STATUS_LABEL[shop.status]}</Badge>
            <span>{physical ? "Physical shop" : "Online store"}</span>
            {shop.category && <span>· {shop.category.name}</span>}
            <a href={storeUrl(shop)} target="_blank" className="flex items-center gap-1 font-semibold text-brand-700" rel="noopener">
              Store page <ExternalLink className="size-3.5" />
            </a>
          </div>
          {shop.rejectionReason && shop.status === "UNVERIFIED" && (
            <p className="mt-2 text-sm font-semibold text-marigold-700">Declined: {shop.rejectionReason}</p>
          )}
          {shop.suspendedReason && <p className="mt-2 text-sm font-semibold text-red-700">Suspended: {shop.suspendedReason}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          {shop.status === "SUSPENDED" ? (
            <Button variant="soft" icon={<RotateCcw className="size-4" />} loading={busy} onClick={() => start("unsuspend")}>
              Lift suspension
            </Button>
          ) : (
            <>
              {physical && shop.status !== "VERIFIED" && (
                <Button icon={<BadgeCheck className="size-4" />} loading={busy && action === null} onClick={() => start("verify")}>
                  Confirm location
                </Button>
              )}
              {physical && (
                <Button variant="secondary" icon={<XCircle className="size-4" />} onClick={() => start("reject")}>
                  {shop.status === "VERIFIED" ? "Remove badge" : "Decline"}
                </Button>
              )}
              <Button variant="danger" icon={<Ban className="size-4" />} onClick={() => start("suspend")}>
                Suspend
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Two columns that stack on their own, so no card is stretched to match the one beside it.
          The location check comes first on phones: it's what the queue is for. */}
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className="space-y-5">
          <Card className="space-y-3 p-4">
            <h2 className="font-bold">Owner and shop</h2>
            <dl className="grid grid-cols-[8rem_1fr] gap-y-2 text-sm">
              <dt className="text-stone-500">Owner</dt>
              <dd>
                {[shop.owner.name || "—", shop.owner.phone && localPhone(shop.owner.phone), shop.owner.email].filter(Boolean).join(" · ")}
              </dd>
              <dt className="text-stone-500">Shop phone</dt>
              <dd>{localPhone(shop.phone)}</dd>
              <dt className="text-stone-500">Created</dt>
              <dd>{formatDateTime(shop.createdAt)}</dd>
              <dt className="text-stone-500">Products</dt>
              <dd>{shop._count.products}</dd>
              <dt className="text-stone-500">Paid sales</dt>
              <dd>
                {shop.paidSales.count} · {money(shop.paidSales.salesKobo)}
              </dd>
              <dt className="text-stone-500">Staff</dt>
              <dd>{shop.members.length ? shop.members.map((m) => `${m.name} (${m.role.toLowerCase()}, ${m.status.toLowerCase()})`).join(", ") : "None"}</dd>
            </dl>
            {shop.description && <p className="border-t border-stone-100 pt-3 text-sm text-stone-600">{shop.description}</p>}
          </Card>
          {physical && <SellerTrust shop={shop} onChange={load} />}
        </div>
        {physical ? (
          <div className="order-first lg:order-none">
            <Card className="space-y-3 p-4">
              <h2 className="font-bold">Location check</h2>
              {pin && <PinMap lat={pin.lat} lng={pin.lng} />}
              <p className="text-sm">
                <span className="font-semibold">{locationLine(shop) || "No in-market details"}</span>
                {shop.landmark && <span className="text-stone-500"> · near {shop.landmark}</span>}
              </p>
              {shop.shopFrontUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={shop.shopFrontUrl} alt="Shop front" className="aspect-[4/3] w-full rounded-2xl object-cover" />
              ) : (
                <p className="rounded-2xl bg-marigold-50 p-3 text-sm text-marigold-700">No shop-front photo yet. Ask the owner to add one, or visit.</p>
              )}
            </Card>
          </div>
        ) : (
          <SellerTrust shop={shop} onChange={load} />
        )}
      </div>

      <Card>
        <h2 className="p-4 pb-2 font-bold">Recent activity</h2>
        <ul className="divide-y divide-stone-100">
          {shop.activity.map((a) => (
            <li key={a.id} className="px-4 py-3 text-sm">
              <p>{a.summary}</p>
              <p className="text-stone-500">
                {a.actorName ?? "System"} · {formatDateTime(a.createdAt)}
              </p>
            </li>
          ))}
          {shop.activity.length === 0 && <li className="px-4 py-6 text-center text-sm text-stone-500">No activity yet.</li>}
        </ul>
      </Card>

      <Sheet
        open={action !== null}
        onClose={() => setAction(null)}
        title={action === "suspend" ? "Suspend this shop" : "Decline verification"}
        footer={
          <Button
            className="w-full"
            size="lg"
            variant={action === "suspend" ? "danger" : "primary"}
            loading={busy}
            disabled={reason.trim().length < 3}
            onClick={() => action && run(action)}
          >
            {action === "suspend" ? "Suspend shop" : "Send back to owner"}
          </Button>
        }
      >
        <Field label="Reason" htmlFor="reason" hint={action ? (NEEDS_REASON[action] ?? undefined) : undefined}>
          <Textarea id="reason" rows={3} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} autoFocus />
        </Field>
        {action === "suspend" && (
          <p className="mt-3 text-sm text-stone-500">
            The shop disappears from the map, search and its store link at once. Owners can still log in and see why.
          </p>
        )}
      </Sheet>
    </div>
  );
}

// Online payments: the owner's ID checks (decide ones waiting for a person), reports and problems.
function SellerTrust({ shop, onChange }: { shop: Detail; onChange: () => void }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const decide = async (status: "VERIFIED" | "FAILED") => {
    const reason = status === "FAILED" ? window.prompt("Why? The owner sees this.") : null;
    if (status === "FAILED" && !reason) return;
    setBusy(true);
    try {
      await api(`/api/admin/shops/${shop.id}/kyc`, {
        method: "POST",
        auth: true,
        body: { status, ...(reason && { reason }) },
      });
      toast(status === "VERIFIED" ? "Seller verified" : "Seller not verified; card payments are off");
      onChange();
    } catch (err) {
      toast(errorMessage(err), "error");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card className="space-y-3 p-4">
      <h2 className="font-bold">Seller ID and online payments</h2>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Badge tone={shop.kycStatus === "VERIFIED" ? "green" : shop.kycStatus === "PENDING" ? "amber" : shop.kycStatus === "FAILED" ? "red" : "stone"}>
          ID: {(shop.kycStatus ?? "NONE").toLowerCase()}
        </Badge>
        <Badge tone={shop.cardPayments ? "green" : "stone"}>Online payments {shop.cardPayments ? "on" : "off"}</Badge>
        {Boolean(shop._count.reports) && (
          <Badge tone="red">
            {shop._count.reports} report{shop._count.reports === 1 ? "" : "s"}
          </Badge>
        )}
        {Boolean(shop._count.disputes) && (
          <Badge tone="amber">
            {shop._count.disputes} problem
            {shop._count.disputes === 1 ? "" : "s"}
          </Badge>
        )}
      </div>
      {shop.kycChecks?.length ? (
        <ul className="space-y-1 text-sm">
          {shop.kycChecks.map((c, i) => (
            <li key={i}>
              {c.kind} ····{c.idLast4} · <span className="font-semibold">{c.status.toLowerCase()}</span>
              {c.nameOnRecord && ` · on record: ${c.nameOnRecord}`}
              {c.failureReason && <span className="text-stone-500"> · {c.failureReason}</span>}
              <span className="text-stone-400"> · {formatDateTime(c.createdAt)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-stone-500">No ID checks yet.</p>
      )}
      <p className="text-sm text-stone-500">Owner profile name: {shop.owner.name ?? "—"}</p>
      <div className="flex flex-wrap gap-2">
        {shop.kycStatus !== "VERIFIED" && shop.kycChecks?.length ? (
          <Button size="sm" loading={busy} onClick={() => decide("VERIFIED")}>
            Mark verified
          </Button>
        ) : null}
        {shop.kycStatus !== "FAILED" && shop.kycStatus !== "NONE" && (
          <Button size="sm" variant="danger" disabled={busy} onClick={() => decide("FAILED")}>
            Not verified
          </Button>
        )}
      </div>
    </Card>
  );
}

// The shop's pin on an OpenStreetMap map, with a link to directions.
function PinMap({ lat, lng }: { lat: number; lng: number }) {
  const d = 0.004;
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${lng - d},${lat - d},${lng + d},${lat + d}&layer=mapnik&marker=${lat},${lng}`;
  return (
    <div className="space-y-1">
      <iframe title="Shop location" src={src} className="h-56 w-full rounded-2xl border-0" referrerPolicy="strict-origin-when-cross-origin" />
      <a href={directionsUrl(lat, lng)} target="_blank" rel="noopener" className="text-sm font-semibold text-brand-700">
        Open in maps · {lat.toFixed(5)}, {lng.toFixed(5)}
      </a>
    </div>
  );
}
