"use client";

import { useApi } from "@/lib/useApi";
import { usePeriod } from "@/lib/period";
import type { Usage } from "@/lib/analytics";
import { Donut, TrendChart } from "@/components/charts/Charts";
import { Failed, Grid, Loading, PageHead, Panel, RankList, Stat, minutes, num, pct, points, slices } from "@/components/dash/Dash";

export default function UsagePage() {
  const { days } = usePeriod();
  const u = useApi<Usage>(`/api/admin/analytics/usage?days=${days}`);
  const d = u.data;
  return (
    <div className="space-y-6">
      <PageHead title="Usage" sub="Visits, time in the app and pages, from the app's own tracking. Time only counts while the page is open and in use." />
      {u.error && <Failed error={u.error} />}
      {!d ? (
        <Loading h="h-28" />
      ) : (
          <Grid>
            <Stat label="Active today (accounts)" value={d.stickiness.dau} sub={`${num(d.stickiness.wau)} this week · ${num(d.stickiness.mau)} this month`} />
            <Stat label="Daily ÷ monthly active" value={0} display={pct(d.stickiness.dauOverMau)} sub="Share of this month's people here today" />
            <Stat label="Visitors" value={d.totals.visitors} sub={`${num(d.totals.signedInUsers)} signed in`} />
            <Stat label="Sessions" value={d.totals.sessions} sub={`${d.totals.avgSessionMinutes} min each on average`} />
            <Stat label="Page views" value={d.totals.pageViews} />
            <Stat label="Time in the app" value={d.totals.minutes} sub={`${minutes(d.totals.minutes)} total · ${d.totals.avgMinutesPerVisitor} min per visitor`} />
          </Grid>
      )}
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Visitors per day" sub="Faint line: signed-in visitors">{d ? <TrendChart data={points(d.days, d.series.visitors, d.series.signedInVisitors)} format="count" name="Visitors" previousName="Signed in" /> : <Loading />}</Panel>
        <Panel title="Active accounts per day">{d ? <TrendChart data={points(d.days, d.series.activeAccounts)} format="count" name="Accounts" /> : <Loading />}</Panel>
        <Panel title="Minutes in the app per day">{d ? <TrendChart data={points(d.days, d.series.minutes)} format="count" name="Minutes" /> : <Loading />}</Panel>
        <Panel title="Page views per day" sub="Faint line: sessions">{d ? <TrendChart data={points(d.days, d.series.pageViews, d.series.sessions)} format="count" name="Page views" previousName="Sessions" /> : <Loading />}</Panel>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Installed app or browser">{d ? <Donut format="count" centerLabel="Visitors" slices={d.platforms.map((r) => ({ label: r.k === "app" ? "Installed app" : "Browser", value: r.c }))} /> : <Loading />}</Panel>
        <Panel title="Device">{d ? <Donut format="count" centerLabel="Visitors" slices={slices(d.devices)} /> : <Loading />}</Panel>
        <Panel title="Most visited pages">{d ? <RankList rows={d.pages.map((r) => ({ label: r.k || "/", sub: `${num(r.visitors)} people`, value: r.c }))} limit={20} /> : <Loading />}</Panel>
      </div>
      {d && !d.totals.visitors && <p className="text-sm text-stone-500">No visits tracked yet in this period. Tracking started with the main app update of 25 Dec 2026.</p>}
    </div>
  );
}
