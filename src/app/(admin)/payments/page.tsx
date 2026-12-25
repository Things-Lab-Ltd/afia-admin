"use client";

import { useApi } from "@/lib/useApi";
import { usePeriod } from "@/lib/period";
import type { Payments, Series } from "@/lib/analytics";
import { money } from "@/lib/format";
import { Donut, TrendChart } from "@/components/charts/Charts";
import { Failed, Grid, Loading, PageHead, Panel, RankList, Stat, nice, pct, points, slices } from "@/components/dash/Dash";

export default function PaymentsPage() {
  const { days } = usePeriod();
  const p = useApi<Payments>(`/api/admin/analytics/payments?days=${days}`);
  const s = useApi<Series>(`/api/admin/analytics/series?days=${days}`);
  const d = p.data;
  const sum = (rows: { c: number; kobo?: number }[] | undefined, by: "c" | "kobo" = "c") => (rows ?? []).reduce((a, r) => a + Number(r[by] ?? 0), 0);
  const ok = d?.attempts.find((a) => a.k === "SUCCESS");

  return (
    <div className="space-y-6">
      <PageHead title="Payments" sub="Online card and transfer payments through Bachs, refunds and problems." />
      {p.error && <Failed error={p.error} />}
      {!d ? (
        <Loading h="h-28" />
      ) : (
        <Grid>
          <Stat label="Paid online" value={Number(ok?.kobo ?? 0)} format="money" sub={`${ok?.c ?? 0} payments`} />
          <Stat label="Payments started" value={sum(d.attempts)} sub={`${pct(d.successRate)} went through`} />
          <Stat label="Refunded" value={sum(d.refunds, "kobo")} format="money" sub={`${sum(d.refunds)} refunds`} />
          <Stat label="Shops taking online payments" value={d.shopsTakingPayments} sub="ID checked, payout account set" />
        </Grid>
      )}
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Online payments per day">{s.data ? <TrendChart data={points(s.data.days, s.data.series.onlinePayments)} format="count" name="Payments" /> : <Loading />}</Panel>
        <Panel title="Paid online per day">{s.data ? <TrendChart data={points(s.data.days, s.data.series.onlineKobo)} name="Paid online" /> : <Loading />}</Panel>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Payments by result">{d ? <Donut format="count" centerLabel="Started" slices={slices(d.attempts)} /> : <Loading />}</Panel>
        <Panel title="How they paid">{d ? <Donut slices={slices(d.channels, "kobo")} /> : <Loading />}</Panel>
        <Panel title="Payment provider">{d ? <Donut format="count" centerLabel="Payments" slices={slices(d.providers)} /> : <Loading />}</Panel>
        <Panel title="Why payments failed">{d ? <RankList rows={d.failureReasons.map((r) => ({ label: r.k, value: r.c }))} empty="No failed payments." /> : <Loading />}</Panel>
        <Panel title="Refunds">{d ? <RankList format="money" rows={d.refunds.map((r) => ({ label: nice(r.k), sub: `${r.c}`, value: Number(r.kobo ?? 0) }))} empty="No refunds." /> : <Loading />}</Panel>
        <Panel title="Payout accounts">{d ? <RankList rows={d.payoutAccounts.map((r) => ({ label: nice(r.k), value: r.c }))} empty="No payout accounts yet." /> : <Loading />}</Panel>
        <Panel title="Problems by status">{d ? <RankList rows={d.disputes.map((r) => ({ label: nice(r.k), value: r.c }))} empty="No problems opened." /> : <Loading />}</Panel>
        <Panel title="How problems ended" className="lg:col-span-2">
          {d ? <RankList rows={d.disputeOutcomes.map((r) => ({ label: nice(r.k), sub: r.kobo ? `${money(Number(r.kobo))} refunded` : undefined, value: r.c }))} empty="None closed yet." /> : <Loading />}
        </Panel>
      </div>
    </div>
  );
}
