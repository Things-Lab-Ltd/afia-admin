"use client";

import { useApi } from "@/lib/useApi";
import { usePeriod } from "@/lib/period";
import type { Breakdowns, Cohort, FunnelData, Series } from "@/lib/analytics";
import { Donut, TrendChart } from "@/components/charts/Charts";
import { Failed, Funnel, Loading, PageHead, Panel, RankList, num, points, slices } from "@/components/dash/Dash";

export default function GrowthPage() {
  const { days } = usePeriod();
  const s = useApi<Series>(`/api/admin/analytics/series?days=${days}`);
  const f = useApi<FunnelData>("/api/admin/analytics/funnel");
  const c = useApi<{ cohorts: Cohort[] }>("/api/admin/analytics/cohorts");
  const b = useApi<Breakdowns>(`/api/admin/analytics/breakdowns?days=${days}`);

  return (
    <div className="space-y-6">
      <PageHead title="Growth" sub="Who signs up, opens a shop, and keeps selling." />
      {s.error && <Failed error={s.error} />}
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Sign-ups per day">{s.data ? <TrendChart data={points(s.data.days, s.data.series.signups)} format="count" name="Sign-ups" /> : <Loading />}</Panel>
        <Panel title="Shops opened per day">{s.data ? <TrendChart data={points(s.data.days, s.data.series.shops)} format="count" name="Shops" /> : <Loading />}</Panel>
        <Panel title="Shops that made a sale, per day">{s.data ? <TrendChart data={points(s.data.days, s.data.series.activeShops)} format="count" name="Selling shops" /> : <Loading />}</Panel>
        <Panel title="Products added per day">{s.data ? <TrendChart data={points(s.data.days, s.data.series.productsAdded)} format="count" name="Products" /> : <Loading />}</Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Seller funnel" sub={f.data ? `All time · ${num(f.data.people.users)} users, ${num(f.data.people.owners)} of them own a shop` : "All time"}>
          {f.data ? <Funnel steps={f.data.steps} /> : f.error ? <Failed error={f.error} /> : <Loading />}
        </Panel>
        <Panel title="Online selling funnel" sub="All time, shops">
          {f.data ? <Funnel steps={f.data.online} /> : <Loading />}
        </Panel>
      </div>

      <Panel title="Weekly shop cohorts" sub="Shops grouped by the week they opened; each cell is the share that made a sale that many weeks later.">
        {c.data ? <CohortTable cohorts={c.data.cohorts} /> : c.error ? <Failed error={c.error} /> : <Loading />}
      </Panel>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="How people sign in">
          {b.data ? (
            <Donut
              format="count"
              centerLabel="Accounts"
              slices={[
                { label: "Google", value: b.data.signupWays.google ?? 0 },
                { label: "Password", value: b.data.signupWays.password ?? 0 },
                { label: "Phone only", value: b.data.signupWays.phone_only ?? 0 },
              ]}
            />
          ) : (
            <Loading />
          )}
          {b.data && <p className="mt-3 text-sm text-stone-500">{num(b.data.signupWays.email_verified)} of {num(b.data.signupWays.email)} emails confirmed.</p>}
        </Panel>
        <Panel title="Shop types">{b.data ? <Donut format="count" centerLabel="Shops" slices={slices(b.data.shopTypes)} /> : <Loading />}</Panel>
        <Panel title="Shop status">{b.data ? <Donut format="count" centerLabel="Shops" slices={slices(b.data.shopStatus)} /> : <Loading />}</Panel>
        <Panel title="Seller ID checks">{b.data ? <Donut format="count" centerLabel="Shops" slices={slices(b.data.kyc)} /> : <Loading />}</Panel>
        <Panel title="Shops by category">{b.data ? <RankList rows={b.data.categories.map((r) => ({ label: r.k, value: r.shops }))} /> : <Loading />}</Panel>
        <Panel title="Shops by area">{b.data ? <RankList rows={b.data.areas.map((r) => ({ label: r.area, sub: r.state, value: r.shops }))} /> : <Loading />}</Panel>
        <Panel title="Staff accounts" className="lg:col-span-3">
          {b.data ? <RankList rows={b.data.staff.map((r) => ({ label: `${r.role.toLowerCase()} · ${r.status.toLowerCase()}`, value: r.c }))} empty="No staff yet." /> : <Loading />}
        </Panel>
      </div>
    </div>
  );
}

function CohortTable({ cohorts }: { cohorts: Cohort[] }) {
  if (!cohorts.length) return <p className="py-6 text-center text-sm text-stone-500">No shops in the last 12 weeks.</p>;
  const width = Math.max(...cohorts.map((c) => c.active.length), 1);
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-xs text-stone-500">
          <tr>
            <th className="p-2 text-left font-medium">Week opened</th>
            <th className="p-2 text-right font-medium">Shops</th>
            {Array.from({ length: width }, (_, i) => (
              <th key={i} className="p-2 text-center font-medium">
                W{i}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cohorts.map((c) => (
            <tr key={c.cohort}>
              <td className="p-2 font-medium">{new Date(`${c.cohort}T12:00:00Z`).toLocaleDateString("en-NG", { day: "numeric", month: "short" })}</td>
              <td className="p-2 text-right tabular">{c.size}</td>
              {Array.from({ length: width }, (_, i) => {
                const v = c.active[i];
                const share = v != null && c.size ? v / c.size : null;
                return (
                  <td key={i} className="p-0.5">
                    {share == null ? (
                      <span className="block h-8" />
                    ) : (
                      <span className="grid h-8 place-items-center rounded-md text-xs font-semibold tabular" style={{ background: `rgba(15,102,71,${0.08 + share * 0.85})`, color: share > 0.45 ? "white" : "#17150f" }} title={`${v} of ${c.size}`}>
                        {Math.round(share * 100)}%
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
