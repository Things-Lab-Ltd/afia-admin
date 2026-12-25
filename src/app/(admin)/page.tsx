"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useApi } from "@/lib/useApi";
import { usePeriod } from "@/lib/period";
import type { FunnelData, Overview, Series } from "@/lib/analytics";
import { money } from "@/lib/format";
import { TrendChart } from "@/components/charts/Charts";
import { Failed, Funnel, Grid, KV, Loading, PageHead, Panel, Stat, num, points } from "@/components/dash/Dash";

export default function OverviewPage() {
  const { days } = usePeriod();
  const o = useApi<Overview>(`/api/admin/analytics/overview?days=${days}`);
  const s = useApi<Series>(`/api/admin/analytics/series?days=${days}`);
  const f = useApi<FunnelData>("/api/admin/analytics/funnel");
  const q = useApi<{ shops: unknown[] }>("/api/admin/shops?queue=1&limit=30");
  const trust = useApi<{ disputes: unknown[] }>("/api/admin/disputes?status=ESCALATED");
  const reports = useApi<{ reports: unknown[] }>("/api/admin/reports");
  const kyc = useApi<{ shops: unknown[] }>("/api/admin/kyc");

  const now = o.data?.now;
  const before = o.data?.before;
  const label = `last ${days} days`;

  return (
    <div className="space-y-6">
      <PageHead title="Overview" sub={`How Afia is doing over the ${label}, compared with the ${days} days before.`} />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <ToDo href="/queue" label="Shops waiting for a location check" n={q.data?.shops.length} />
        <ToDo href="/trust" label="Problems for Afia to decide" n={trust.data?.disputes.length} />
        <ToDo href="/trust?tab=reports" label="Open vendor reports" n={reports.data?.reports.length} />
        <ToDo href="/trust?tab=kyc" label="ID checks waiting" n={kyc.data?.shops.length} />
      </div>

      {o.error ? (
        <Failed error={o.error} />
      ) : !now || !before ? (
        <Loading h="h-52" />
      ) : (
        <Grid>
          <Stat label="Money through shops" value={now.gmvKobo} before={before.gmvKobo} format="money" />
          <Stat label="Paid sales" value={now.sales} before={before.sales} />
          <Stat label="Average sale" value={now.avgSaleKobo} before={before.avgSaleKobo} format="money" />
          <Stat label="Afia kept (online fees)" value={now.afiaKeptKobo} before={before.afiaKeptKobo} format="money" />
          <Stat label="New users" value={now.newUsers} before={before.newUsers} href="/users" />
          <Stat label="Active users" value={now.activeUsers} before={before.activeUsers} href="/usage" />
          <Stat label="New shops" value={now.newShops} before={before.newShops} href="/shops" />
          <Stat label="Shops that sold" value={now.activeShops} before={before.activeShops} />
          <Stat label="Online store orders" value={now.storefrontOrders} before={before.storefrontOrders} />
          <Stat label="Paid online" value={now.onlineKobo} before={before.onlineKobo} format="money" href="/payments" />
          <Stat label="Store page views" value={now.storeViews} before={before.storeViews} />
          <Stat label="WhatsApp / call / directions taps" value={now.contactTaps} before={before.contactTaps} />
          <Stat label="Products added" value={now.productsAdded} before={before.productsAdded} />
          <Stat label="Reviews" value={now.reviews} before={before.reviews} />
          <Stat label="Problems opened" value={now.disputes} before={before.disputes} invert href="/trust" />
          <Stat label="ID checks" value={now.idChecks} before={before.idChecks} />
        </Grid>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Money through shops" sub="Paid sales per day, in-shop and online">
          {s.data ? <TrendChart data={points(s.data.days, s.data.series.gmvKobo)} name="Sales" /> : s.error ? <Failed error={s.error} /> : <Loading />}
        </Panel>
        <Panel title="People" sub="Active users per day (signed in and used the app)">
          {s.data ? <TrendChart data={points(s.data.days, s.data.series.activeUsers)} format="count" name="Active users" /> : <Loading />}
        </Panel>
        <Panel title="New shops and sign-ups" sub="Per day">
          {s.data ? <TrendChart data={points(s.data.days, s.data.series.signups, s.data.series.shops)} format="count" name="Sign-ups" previousName="Shops opened" /> : <Loading />}
        </Panel>
        <Panel title="Seller funnel" sub="All time, from shop opened to selling online" action={<Link href="/growth" className="flex items-center gap-1 text-sm font-semibold text-brand-700">Growth <ArrowRight className="size-4" /></Link>}>
          {f.data ? <Funnel steps={f.data.steps} /> : <Loading />}
        </Panel>
      </div>

      {o.data && (
        <Panel title="All time">
          <div className="grid gap-x-8 md:grid-cols-2">
            <KV
              rows={[
                ["Users", num(o.data.totals.users)],
                ["Shops", num(o.data.totals.shops)],
                ["Products", num(o.data.totals.products)],
                ["Shop customers", num(o.data.totals.customers)],
                ["Staff accounts", num(o.data.totals.staff)],
              ]}
            />
            <KV
              rows={[
                ["Paid sales", num(o.data.totals.sales)],
                ["Money through shops", money(o.data.totals.gmvKobo)],
                ["Online payments", num(o.data.totals.onlinePayments)],
                ["Paid online", money(o.data.totals.onlineKobo)],
                ["Admins", num(o.data.totals.admins)],
              ]}
            />
          </div>
        </Panel>
      )}
    </div>
  );
}

function ToDo({ href, label, n }: { href: string; label: string; n: number | undefined }) {
  return (
    <Link href={href} className={`flex items-center justify-between gap-3 rounded-2xl p-4 transition hover:-translate-y-0.5 ${n ? "bg-marigold-50 ring-1 ring-marigold-300" : "bg-white ring-1 ring-stone-200"}`}>
      <span className="text-sm font-medium text-stone-600">{label}</span>
      <span className="text-2xl font-semibold tabular">{n == null ? "…" : n >= 30 ? "30+" : n}</span>
    </Link>
  );
}
