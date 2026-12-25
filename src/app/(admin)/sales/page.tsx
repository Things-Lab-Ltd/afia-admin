"use client";

import { useApi } from "@/lib/useApi";
import { usePeriod } from "@/lib/period";
import type { Breakdowns, Series } from "@/lib/analytics";
import { Bars, Donut, TrendChart } from "@/components/charts/Charts";
import { Failed, Heatmap, Loading, PageHead, Panel, RankList, nice, points, slices } from "@/components/dash/Dash";

export default function SalesPage() {
  const { days } = usePeriod();
  const s = useApi<Series>(`/api/admin/analytics/series?days=${days}`);
  const b = useApi<Breakdowns>(`/api/admin/analytics/breakdowns?days=${days}`);

  return (
    <div className="space-y-6">
      <PageHead title="Sales" sub="Every paid sale across all shops: in the shop and through online stores." />
      {(s.error || b.error) && <Failed error={(s.error || b.error)!} />}
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Money through shops per day">{s.data ? <TrendChart data={points(s.data.days, s.data.series.gmvKobo)} name="Sales" /> : <Loading />}</Panel>
        <Panel title="Paid sales per day">{s.data ? <TrendChart data={points(s.data.days, s.data.series.sales)} format="count" name="Sales" /> : <Loading />}</Panel>
        <Panel title="Online store orders per day">{s.data ? <TrendChart data={points(s.data.days, s.data.series.storefrontOrders)} format="count" name="Orders" /> : <Loading />}</Panel>
        <Panel title="Paid online per day">{s.data ? <TrendChart data={points(s.data.days, s.data.series.onlineKobo)} name="Paid online" /> : <Loading />}</Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="How buyers paid">{b.data ? <Donut slices={slices(b.data.paymentMethods, "kobo")} /> : <Loading />}</Panel>
        <Panel title="Where sales came from">{b.data ? <Donut slices={b.data.sources.map((r) => ({ label: r.k === "POS" ? "In the shop" : "Online store", value: Number(r.kobo ?? 0) }))} /> : <Loading />}</Panel>
        <Panel title="Items per sale">{b.data ? <Bars data={b.data.baskets.map((r) => ({ label: r.k, value: r.c }))} name="Sales" /> : <Loading />}</Panel>
      </div>

      <Panel title="When people buy" sub="Paid sales by weekday and hour, Enugu time">
        {b.data ? <Heatmap cells={b.data.hours} /> : <Loading h="h-40" />}
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Top shops" sub="By money taken">
          {b.data ? <RankList format="money" rows={b.data.topShops.map((r) => ({ label: r.name, sub: `${r.sales} sales${r.area ? ` · ${r.area}` : ""}`, value: r.kobo, href: `/shops/${r.id}` }))} limit={20} /> : <Loading />}
        </Panel>
        <Panel title="Top products" sub="By money taken">
          {b.data ? <RankList format="money" rows={b.data.topProducts.map((r) => ({ label: r.name, sub: `${r.shop} · ${r.qty} sold`, value: r.kobo }))} limit={20} /> : <Loading />}
        </Panel>
        <Panel title="Sales by category">{b.data ? <RankList format="money" rows={b.data.categories.map((r) => ({ label: r.k, sub: `${r.shops} shops`, value: r.kobo }))} /> : <Loading />}</Panel>
        <Panel title="Sales by area">{b.data ? <RankList format="money" rows={b.data.areas.map((r) => ({ label: r.area, sub: r.state, value: r.kobo }))} /> : <Loading />}</Panel>
        <Panel title="Online orders: how they're handed over">{b.data ? <RankList rows={b.data.fulfillment.map((r) => ({ label: nice(r.k), value: r.c }))} empty="No online orders yet." /> : <Loading />}</Panel>
        <Panel title="Online orders by status">{b.data ? <RankList rows={b.data.orderStatus.map((r) => ({ label: nice(r.k), value: r.c }))} empty="No online orders yet." /> : <Loading />}</Panel>
      </div>
    </div>
  );
}
