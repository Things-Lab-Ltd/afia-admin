"use client";

import { useApi } from "@/lib/useApi";
import { usePeriod } from "@/lib/period";
import type { Operations } from "@/lib/analytics";
import { money } from "@/lib/format";
import { Failed, Loading, PageHead, Panel, RankList, nice, num, pct } from "@/components/dash/Dash";

// How many shops use each part of the seller app, out of all shops.
export default function ToolsPage() {
  const { days } = usePeriod();
  const o = useApi<Operations>(`/api/admin/analytics/operations?days=${days}`);
  const d = o.data;
  if (o.error) return <Failed error={o.error} />;
  const shops = d?.shops ?? 0;
  const use = (label: string, n: number, extra?: string) => ({ label, n, extra });
  const rows = d
    ? [
        use("Have staff", d.with_staff),
        use("Use shifts", d.using_shifts),
        use("Close the day", d.closing_days, `${num(d.day_closes)} day closes`),
        use("Count stock", d.counting_stock),
        use("Log expenses", d.logging_expenses, money(d.expenses_kobo)),
        use("Log purchases", d.logging_purchases, money(d.purchases_kobo)),
        use("Use a shared shop phone", d.shop_phones),
      ]
    : [];
  return (
    <div className="space-y-6">
      <PageHead title="Seller tools" sub={`Which parts of the seller app shops use, in the last ${days} days.`} />
      {!d ? (
        <Loading />
      ) : (
        <>
          <Panel title="Shops using each tool" sub={`Out of ${num(shops)} shops`}>
            <ul className="space-y-2">
              {rows.map((r) => (
                <li key={r.label} className="grid grid-cols-[minmax(0,12rem)_minmax(0,1fr)_7rem] items-center gap-3 text-sm">
                  <span className="truncate text-stone-600">{r.label}</span>
                  <span className="h-6 rounded-lg bg-stone-100">
                    <span className="block h-full rounded-lg bg-brand-600" style={{ width: `${shops ? Math.max(1, (r.n / shops) * 100) : 0}%` }} />
                  </span>
                  <span className="text-right">
                    <span className="font-semibold tabular">{num(r.n)}</span> <span className="text-xs text-stone-400">{shops ? pct(r.n / shops) : ""}</span>
                    {r.extra && <span className="block text-xs text-stone-400">{r.extra}</span>}
                  </span>
                </li>
              ))}
            </ul>
          </Panel>
          <div className="grid gap-4 lg:grid-cols-3">
            <Panel title="Products">
              <RankList
                rows={[
                  { label: "All products", value: d.products },
                  { label: "Without a photo", value: d.products_no_photo },
                  { label: "Running low", value: d.products_low },
                  { label: "Out of stock", value: d.products_out },
                ]}
              />
            </Panel>
            <Panel title="Customers and credit">
              <RankList
                rows={[
                  { label: "Shop customers", value: d.customers },
                  { label: "Owing (open credit)", value: d.credit_open, sub: money(d.credit_owed_kobo) },
                  { label: "Unpaid invoices", value: d.invoices_unpaid },
                  { label: "Cancelled sales", value: d.cancelled },
                  { label: "Staff approvals asked", value: d.approvals },
                  { label: "Bank transfers seen", value: d.incoming_transfers },
                ]}
              />
            </Panel>
            <Panel title="Notifications">
              <RankList
                rows={[
                  { label: "Sent", value: d.notifications },
                  { label: "Read", value: d.notifications_read, sub: d.notifications ? pct(d.notifications_read / d.notifications) : undefined },
                ]}
              />
            </Panel>
          </div>
          <Panel title="Most common actions in shops" sub="From every shop's activity log">
            <RankList rows={d.actions.map((r) => ({ label: nice(r.k), value: r.c }))} limit={30} />
          </Panel>
        </>
      )}
    </div>
  );
}
