"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useApi } from "@/lib/useApi";
import type { UserDetail } from "@/lib/analytics";
import { formatDateTime, localPhone } from "@/lib/format";
import { Badge, Card } from "@/components/ui/Display";
import { Failed, KV, Loading, Panel, dateTime, minutes, nice, num } from "@/components/dash/Dash";

export default function UserPage() {
  const { userId } = useParams<{ userId: string }>();
  const { data, error } = useApi<UserDetail>(`/api/admin/users/${userId}`);
  if (error) return <Failed error={error} />;
  if (!data) return <Loading h="h-96" />;
  const u = data.user;
  const active = new Set(data.activeDays.map((d) => d.slice(0, 10)));
  // The last 8 weeks as a strip of days, today on the right.
  const strip = lastDays(56);

  return (
    <div className="space-y-5">
      <Link href="/users" className="inline-flex items-center gap-1 text-sm font-semibold text-stone-600 hover:text-ink">
        <ArrowLeft className="size-4" /> Users
      </Link>
      <div>
        <h1 className="text-3xl font-bold">
          {u.name || "No name"} {u.role === "ADMIN" && <Badge tone="blue">Afia team</Badge>}
        </h1>
        <p className="text-stone-500">{[u.email, localPhone(u.phone)].filter(Boolean).join(" · ")}</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Account">
          <KV
            rows={[
              ["Joined", formatDateTime(u.createdAt)],
              ["Email confirmed", u.emailVerified ? "Yes" : "No"],
              ["Google", u.google ? "Linked" : "No"],
              ["Password", u.password ? "Set" : "No"],
              ["Reviews written", num(u.reviews)],
              ["Online store orders", num(data.storefrontOrders)],
            ]}
          />
        </Panel>
        <Panel title="Last 30 days in the app">
          <KV
            rows={[
              ["Days active", num(data.usage.days)],
              ["Time in the app", minutes(data.usage.minutes)],
              ["Sessions", num(data.usage.sessions)],
              ["Page views", num(data.usage.pageViews)],
              ["Uses", [...(data.usage.platforms ?? []).map((p) => (p === "app" ? "installed app" : "browser")), ...(data.usage.devices ?? [])].join(", ") || "—"],
            ]}
          />
        </Panel>
        <Panel title="Shops">
          <ul className="space-y-2 text-sm">
            {data.shops.map((s) => (
              <li key={s.id}>
                <Link href={`/shops/${s.id}`} className="font-semibold text-brand-800 hover:underline">
                  {s.name}
                </Link>{" "}
                <span className="text-stone-500">
                  · owner · {nice(s.status)} · ID {nice(s.kycStatus)}
                </span>
              </li>
            ))}
            {data.memberships.map((m) => (
              <li key={m.shop.id}>
                <Link href={`/shops/${m.shop.id}`} className="font-semibold text-brand-800 hover:underline">
                  {m.shop.name}
                </Link>{" "}
                <span className="text-stone-500">
                  · {m.role.toLowerCase()} · {m.status.toLowerCase()}
                </span>
              </li>
            ))}
            {!data.shops.length && !data.memberships.length && <li className="text-stone-500">No shop. Buyer only.</li>}
          </ul>
        </Panel>
      </div>
      <Panel title="Days active" sub="Last 8 weeks, signed in and used the app">
        <div className="flex flex-wrap gap-1">
          {strip.map((d) => (
            <span key={d} title={d} className={`size-4 rounded-[3px] ${active.has(d) ? "bg-brand-600" : "bg-stone-100"}`} />
          ))}
        </div>
      </Panel>
      <Card>
        <h2 className="p-4 pb-2 font-bold">Recent activity</h2>
        <ul className="divide-y divide-stone-100">
          {data.events.map((e, i) => (
            <li key={i} className="flex flex-wrap gap-x-3 px-4 py-2 text-sm">
              <span className="w-28 shrink-0 text-stone-500">{dateTime(e.createdAt)}</span>
              <span className="font-mono text-xs leading-5">{e.name}</span>
              <span className="text-stone-600">{e.path}</span>
              {e.props && <span className="min-w-0 truncate font-mono text-xs leading-5 text-stone-400">{JSON.stringify(e.props)}</span>}
            </li>
          ))}
          {!data.events.length && <li className="px-4 py-6 text-center text-sm text-stone-500">Nothing tracked for this person yet.</li>}
        </ul>
      </Card>
    </div>
  );
}

// Enugu dates (UTC+1) for the last n days, oldest first.
function lastDays(n: number) {
  const today = new Date(new Date().getTime() + 3_600_000);
  return Array.from({ length: n }, (_, i) => new Date(today.getTime() - (n - 1 - i) * 86_400_000).toISOString().slice(0, 10));
}
