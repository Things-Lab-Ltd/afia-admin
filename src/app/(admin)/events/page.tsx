"use client";

import { useState } from "react";
import { useApi } from "@/lib/useApi";
import { usePeriod } from "@/lib/period";
import type { Events } from "@/lib/analytics";
import { TrendChart } from "@/components/charts/Charts";
import { Card } from "@/components/ui/Display";
import { Failed, Loading, PageHead, Panel, RankList, dateTime, num, points } from "@/components/dash/Dash";
import { cn } from "@/components/ui/cn";

// Everything tracked, by name. Pick one to see it per day and its latest occurrences.
export default function EventsPage() {
  const { days } = usePeriod();
  const [name, setName] = useState<string | null>(null);
  const e = useApi<Events>(`/api/admin/analytics/events?days=${days}${name ? `&name=${encodeURIComponent(name)}` : ""}`);
  const d = e.data;
  return (
    <div className="space-y-6">
      <PageHead title="Events" sub="Everything the app and the server record: page views, taps, sign-ins, emails, payments, errors." />
      {e.error && <Failed error={e.error} />}
      <div className="grid gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <Card className="h-fit p-2">
          <button onClick={() => setName(null)} className={cn("flex w-full justify-between rounded-xl px-3 py-2 text-sm", !name ? "bg-ink text-white" : "hover:bg-stone-50")}>
            <span className="font-semibold">All events</span>
          </button>
          {(d?.names ?? []).map((n) => (
            <button key={n.k} onClick={() => setName(n.k)} className={cn("flex w-full justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm", name === n.k ? "bg-ink text-white" : "hover:bg-stone-50")}>
              <span className="truncate font-mono text-xs leading-5">{n.k}</span>
              <span className="shrink-0 tabular">{num(n.c)}</span>
            </button>
          ))}
          {d && !d.names.length && <p className="p-3 text-sm text-stone-500">Nothing recorded in this period.</p>}
        </Card>
        <div className="min-w-0 space-y-4">
          {name && d?.daily && (
            <Panel title={name} sub={`${num(d.names.find((n) => n.k === name)?.people)} people`}>
              <TrendChart data={points(d.daily.days, d.daily.values)} format="count" name={name} />
            </Panel>
          )}
          {!name && (
            <div className="grid gap-4 xl:grid-cols-2">
              <Panel title="Most tapped" sub="Buttons and links, by label">
                {d ? <RankList rows={d.clicks.map((c) => ({ label: c.k || "(no label)", sub: c.path ?? undefined, value: c.c }))} limit={20} empty="No taps recorded yet." /> : <Loading />}
              </Panel>
              <Panel title="Sign-ins and sign-ups by method">
                {d ? <RankList rows={d.logins.map((l) => ({ label: `${l.k.replace("auth.", "")} · ${l.method}`, value: l.c }))} empty="None recorded yet." /> : <Loading />}
              </Panel>
            </div>
          )}
          <Panel title="Latest">
            {!d ? (
              <Loading />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-left text-xs uppercase text-stone-500">
                    <tr>
                      <th className="p-2">When</th>
                      <th className="p-2">Event</th>
                      <th className="p-2">Page</th>
                      <th className="p-2">Details</th>
                      <th className="p-2">Device</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {d.recent.map((r, i) => (
                      <tr key={i} className="align-top">
                        <td className="whitespace-nowrap p-2 text-stone-500">{dateTime(r.createdAt)}</td>
                        <td className="p-2 font-mono text-xs">{r.name}</td>
                        <td className="max-w-48 truncate p-2 text-stone-600">{r.path}</td>
                        <td className="max-w-md p-2 font-mono text-xs text-stone-500">
                          <span className="line-clamp-2 break-all">{r.props ? JSON.stringify(r.props) : ""}</span>
                        </td>
                        <td className="whitespace-nowrap p-2 text-stone-500">{[r.platform, r.device].filter(Boolean).join(" · ")}{r.userId ? " · signed in" : ""}</td>
                      </tr>
                    ))}
                    {!d.recent.length && (
                      <tr>
                        <td colSpan={5} className="p-6 text-center text-stone-500">Nothing yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
