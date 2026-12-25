"use client";

import { useApi } from "@/lib/useApi";
import { usePeriod } from "@/lib/period";
import type { Health } from "@/lib/analytics";
import { Bars } from "@/components/charts/Charts";
import { Badge } from "@/components/ui/Display";
import { Failed, Grid, Loading, PageHead, Panel, Stat, dateTime, num, pct } from "@/components/dash/Dash";

// Good / needs work limits for page speed (Google's Core Web Vitals), in seconds (CLS has no unit).
const VITAL: Record<string, { label: string; good: number; poor: number; unit: string }> = {
  LCP: { label: "Main content shows", good: 2.5, poor: 4, unit: "s" },
  FCP: { label: "First paint", good: 1.8, poor: 3, unit: "s" },
  INP: { label: "Reacts to a tap", good: 0.2, poor: 0.5, unit: "s" },
  TTFB: { label: "Server answers", good: 0.8, poor: 1.8, unit: "s" },
  CLS: { label: "Layout jumps", good: 0.1, poor: 0.25, unit: "" },
};

export default function HealthPage() {
  const { days } = usePeriod();
  const h = useApi<Health>(`/api/admin/analytics/health?days=${days}`);
  const d = h.data;
  const sends = d?.sends ?? {};
  return (
    <div className="space-y-6">
      <PageHead title="Health" sub="Is everything working: API speed and failures, app errors, emails, payments, page speed. Up to the last 30 days." />
      {h.error && <Failed error={h.error} />}
      {!d ? (
        <Loading h="h-28" />
      ) : (
        <Grid>
          <Stat label="API requests" value={d.requests} sub={`${pct(d.errorRate, 2)} failed on our side`} />
          <Stat label="Server errors" value={d.serverErrors.reduce((a, r) => a + r.c, 0)} sub={`${d.serverErrors.length} different`} />
          <Stat label="App errors (browsers)" value={d.clientErrors.reduce((a, r) => a + r.c, 0)} sub={`${d.clientErrors.length} different`} />
          <Stat label="Emails sent" value={sends["email.sent"] ?? 0} sub={`${num(sends["email.failed"])} failed`} />
          <Stat label="Texts sent" value={sends["sms.sent"] ?? 0} sub={`${num(sends["sms.failed"])} failed`} />
          <Stat label="Payments started" value={sends["payment.started"] ?? 0} />
          <Stat label="Payment webhooks" value={sends["payment.webhook"] ?? 0} sub={`${num(sends["payment.webhook_rejected"])} rejected`} />
        </Grid>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Requests per hour" sub="Last 48 hours">
          {d ? <Bars data={d.hourly.map((r) => ({ label: r.h.slice(11) + "h", title: r.h.replace("T", " ") + ":00", value: r.c }))} name="Requests" highlight={false} /> : <Loading />}
        </Panel>
        <Panel title="Average answer time per hour" sub="Milliseconds, last 48 hours">
          {d ? <Bars data={d.hourly.map((r) => ({ label: r.h.slice(11) + "h", title: r.h.replace("T", " ") + ":00", value: r.avg_ms ?? 0 }))} name="ms" /> : <Loading />}
        </Panel>
      </div>

      <Panel title="Page speed" sub="From real visits. Median and slowest quarter.">
        {!d ? (
          <Loading h="h-24" />
        ) : !d.vitals.length ? (
          <p className="text-sm text-stone-500">No visits measured yet.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {d.vitals.map((v) => {
              const m = VITAL[v.k] ?? { label: v.k, good: Infinity, poor: Infinity, unit: "" };
              const p75 = v.p75 ?? 0;
              const tone = p75 <= m.good ? "green" : p75 <= m.poor ? "amber" : "red";
              return (
                <div key={v.k} className="rounded-2xl bg-stone-50 p-3">
                  <p className="text-sm text-stone-500">{m.label}</p>
                  <p className="mt-1 text-xl font-semibold tabular">
                    {v.p50?.toFixed(m.unit ? 2 : 3)}
                    {m.unit}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-stone-500">
                    <Badge tone={tone}>{tone === "green" ? "Good" : tone === "amber" ? "Needs work" : "Slow"}</Badge>
                    slowest quarter {p75.toFixed(m.unit ? 2 : 3)}
                    {m.unit} · {v.k}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </Panel>

      <Panel title="API endpoints" sub="Busiest first. Speed in milliseconds.">
        {!d ? (
          <Loading />
        ) : (
          <div className="max-h-[32rem] overflow-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-white text-left text-xs uppercase text-stone-500">
                <tr>
                  <th className="p-2">Endpoint</th>
                  <th className="p-2 text-right">Requests</th>
                  <th className="p-2 text-right">Average</th>
                  <th className="p-2 text-right">Slowest</th>
                  <th className="p-2 text-right">Turned away (4xx)</th>
                  <th className="p-2 text-right">Failed (5xx)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {d.routes.map((r) => (
                  <tr key={r.k}>
                    <td className="p-2 font-mono text-xs">{r.k}</td>
                    <td className="p-2 text-right tabular">{num(r.c)}</td>
                    <td className={`p-2 text-right tabular ${r.avg_ms > 800 ? "font-semibold text-red-700" : r.avg_ms > 300 ? "text-marigold-700" : ""}`}>{num(r.avg_ms)}</td>
                    <td className="p-2 text-right tabular text-stone-500">{num(r.max_ms)}</td>
                    <td className="p-2 text-right tabular text-stone-500">{num(r.client_errors)}</td>
                    <td className={`p-2 text-right tabular ${r.errors ? "font-semibold text-red-700" : "text-stone-400"}`}>{num(r.errors)}</td>
                  </tr>
                ))}
                {!d.routes.length && (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-stone-500">No requests recorded yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <ErrorList title="Server errors" rows={d?.serverErrors} />
        <ErrorList title="App errors in browsers" rows={d?.clientErrors} />
      </div>
    </div>
  );
}

function ErrorList({ title, rows }: { title: string; rows: Health["serverErrors"] | undefined }) {
  return (
    <Panel title={title}>
      {!rows ? (
        <Loading h="h-32" />
      ) : !rows.length ? (
        <p className="py-6 text-center text-sm text-stone-500">None. 🎉</p>
      ) : (
        <ul className="divide-y divide-stone-100">
          {rows.map((r, i) => (
            <li key={i} className="py-2 text-sm">
              <div className="flex justify-between gap-3">
                <p className="min-w-0 break-words font-mono text-xs">{r.k || "(no message)"}</p>
                <span className="shrink-0 font-semibold tabular">{r.c}×</span>
              </div>
              <p className="text-xs text-stone-400">
                {r.path} · last {dateTime(r.last)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
