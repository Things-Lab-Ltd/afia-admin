"use client";

import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { money } from "@/lib/format";
import { PERIODS, usePeriod } from "@/lib/period";
import { Card, Skeleton } from "@/components/ui/Display";
import { cn } from "@/components/ui/cn";
import type { Point } from "@/components/charts/Charts";

export const num = (v: number | null | undefined) => (v ?? 0).toLocaleString("en-NG");
export const pct = (v: number | null | undefined, digits = 0) => (v == null ? "—" : `${(v * 100).toFixed(digits)}%`);
const CODES = new Set(["pos", "kyc", "nin", "bvn", "id", "cac", "ussd", "qr"]);
export const nice = (s: string | null | undefined) =>
  s
    ? s
        .replace(/_/g, " ")
        .toLowerCase()
        .split(" ")
        .map((w) => (CODES.has(w) ? w.toUpperCase() : w))
        .join(" ")
        .replace(/^./, (c) => c.toUpperCase())
    : "—";
export const minutes = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`);
export const dateTime = (d: string | Date | null | undefined) =>
  d ? new Date(d).toLocaleString("en-NG", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" }) : "—";
export const dayLabel = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-NG", { day: "numeric", month: "short" });

// A daily series as chart points. Long periods are grouped into weeks so the chart stays readable.
export function points(days: string[], values: number[], previous?: number[]): Point[] {
  if (days.length <= 92) {
    return days.map((d, i) => ({ label: dayLabel(d), title: new Date(`${d}T12:00:00Z`).toDateString(), value: values[i] ?? 0, ...(previous && { previous: previous[i] ?? 0 }) }));
  }
  const out: Point[] = [];
  for (let i = 0; i < days.length; i += 7) {
    const sum = values.slice(i, i + 7).reduce((a, b) => a + (b ?? 0), 0);
    out.push({ label: dayLabel(days[i]), title: `Week of ${dayLabel(days[i])}`, value: sum });
  }
  return out;
}

export function PageHead({ title, sub, period = true, children }: { title: string; sub?: string; period?: boolean; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-3xl font-bold">{title}</h1>
        {sub && <p className="mt-1 max-w-2xl text-stone-500">{sub}</p>}
      </div>
      <div className="flex items-center gap-2">
        {children}
        {period && <PeriodPicker />}
      </div>
    </div>
  );
}

export function PeriodPicker() {
  const { days, setDays } = usePeriod();
  return (
    <div className="flex rounded-full bg-white p-1 ring-1 ring-stone-200">
      {PERIODS.map((p) => (
        <button
          key={p.value}
          onClick={() => setDays(p.value)}
          className={cn("rounded-full px-3 py-1 text-sm font-semibold transition", days === p.value ? "bg-ink text-white" : "text-stone-500 hover:text-ink")}
        >
          {p.label}
        </button>
      ))}
    </div>
  );
}

// One number, with how it moved against the period before.
export function Stat({ label, value, before, format = "count", sub, href, invert, display }: { label: string; value: number; before?: number; format?: "count" | "money"; sub?: string; href?: string; invert?: boolean; display?: string }) {
  const shown = display ?? (format === "money" ? money(value) : num(value));
  let change: number | null = null;
  if (before != null) change = before === 0 ? (value === 0 ? 0 : null) : (value - before) / before;
  const up = change != null && change > 0.005;
  const down = change != null && change < -0.005;
  const good = invert ? down : up;
  const bad = invert ? up : down;
  const body = (
    <Card className="h-full p-4">
      <p className="truncate text-sm font-medium text-stone-500">{label}</p>
      <p className="mt-1 truncate text-xl font-semibold tabular sm:text-2xl">{shown}</p>
      <div className="mt-1 flex items-center gap-1.5 text-xs">
        {before != null && (
          <span className={cn("inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold", good ? "bg-brand-50 text-brand-700" : bad ? "bg-red-50 text-red-700" : "bg-stone-100 text-stone-500")}>
            {up ? <ArrowUpRight className="size-3" /> : down ? <ArrowDownRight className="size-3" /> : <Minus className="size-3" />}
            {change == null ? "new" : `${Math.abs(change * 100).toFixed(0)}%`}
          </span>
        )}
        <span className="truncate text-stone-500">{sub ?? (before != null ? `vs ${format === "money" ? money(before) : num(before)} before` : "")}</span>
      </div>
    </Card>
  );
  return href ? (
    <Link href={href} className="block transition hover:-translate-y-0.5">
      {body}
    </Link>
  ) : (
    body
  );
}

export function Panel({ title, sub, children, className, action }: { title: string; sub?: string; children: React.ReactNode; className?: string; action?: React.ReactNode }) {
  return (
    <Card className={cn("min-w-0 p-4", className)}>
      <div className="mb-3 flex items-start justify-between gap-2">
        <div>
          <h2 className="font-bold">{title}</h2>
          {sub && <p className="text-sm text-stone-500">{sub}</p>}
        </div>
        {action}
      </div>
      {children}
    </Card>
  );
}

export const Grid = ({ children, cols = 4 }: { children: React.ReactNode; cols?: 2 | 3 | 4 }) => (
  <div className={cn("grid gap-3", cols === 4 ? "grid-cols-2 lg:grid-cols-4" : cols === 3 ? "md:grid-cols-3" : "lg:grid-cols-2")}>{children}</div>
);

export const Loading = ({ h = "h-64" }: { h?: string }) => <Skeleton className={h} />;
export const Failed = ({ error }: { error: string }) => <p className="rounded-2xl bg-red-50 p-4 text-red-700">{error}</p>;

// A ranked list with a bar behind each row, e.g. top search terms.
export function RankList({
  rows,
  format = "count",
  empty = "Nothing yet.",
  limit = 12,
}: {
  rows: { label: string; value: number; sub?: string; href?: string }[];
  format?: "count" | "money";
  empty?: string;
  limit?: number;
}) {
  if (!rows.length) return <p className="py-6 text-center text-sm text-stone-500">{empty}</p>;
  const max = Math.max(...rows.map((r) => r.value), 1);
  // Biggest first, whatever order the rows came in.
  const sorted = [...rows].sort((a, b) => b.value - a.value);
  return (
    <ol className="space-y-1.5">
      {sorted.slice(0, limit).map((r, i) => {
        const inner = (
          <>
            <span className="absolute inset-y-0 left-0 rounded-lg bg-brand-50" style={{ width: `${(r.value / max) * 100}%` }} />
            <span className="relative min-w-0 flex-1 truncate">
              {r.label}
              {r.sub && <span className="text-stone-400"> · {r.sub}</span>}
            </span>
            <span className="relative font-semibold tabular">{format === "money" ? money(r.value) : num(r.value)}</span>
          </>
        );
        return (
          <li key={`${r.label}-${i}`}>
            {r.href ? (
              <Link href={r.href} {...(r.href.startsWith("http") && { target: "_blank", rel: "noopener" })} className="relative flex items-center gap-3 px-2 py-1.5 text-sm hover:underline">
                {inner}
              </Link>
            ) : (
              <div className="relative flex items-center gap-3 px-2 py-1.5 text-sm">{inner}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

// Steps, each with how many made it and the share of the step before.
export function Funnel({ steps }: { steps: { key: string; label: string; value: number }[] }) {
  const top = Math.max(steps[0]?.value ?? 0, 1);
  return (
    <ol className="space-y-2">
      {steps.map((s, i) => {
        const prev = i ? steps[i - 1].value : null;
        return (
          <li key={s.key} className="grid grid-cols-[minmax(0,10rem)_minmax(0,1fr)_4.5rem] items-center gap-3 text-sm">
            <span className="truncate text-stone-600">{s.label}</span>
            <span className="h-7 rounded-lg bg-stone-100">
              <span className="block h-full rounded-lg bg-brand-600" style={{ width: `${Math.max(2, (s.value / top) * 100)}%` }} />
            </span>
            <span className="text-right">
              <span className="font-semibold tabular">{num(s.value)}</span>
              {prev != null && <span className="block text-xs text-stone-400">{prev ? pct(s.value / prev) : "—"}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
// Weekday × hour of day, darker = busier (Enugu time).
export function Heatmap({ cells }: { cells: { dow: number; hour: number; c: number }[] }) {
  const max = Math.max(1, ...cells.map((c) => c.c));
  const at = new Map(cells.map((c) => [`${c.dow}-${c.hour}`, c.c]));
  return (
    <div className="overflow-x-auto">
      <table className="text-[10px] text-stone-500">
        <thead>
          <tr>
            <th />
            {Array.from({ length: 24 }, (_, h) => (
              <th key={h} className="w-5 font-normal">
                {h % 3 === 0 ? h : ""}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[1, 2, 3, 4, 5, 6, 0].map((d) => (
            <tr key={d}>
              <td className="pr-2 font-medium">{DOW[d]}</td>
              {Array.from({ length: 24 }, (_, h) => {
                const v = at.get(`${d}-${h}`) ?? 0;
                return (
                  <td key={h} className="p-[1.5px]">
                    <span
                      title={`${DOW[d]} ${h}:00 · ${v}`}
                      className="block size-4 rounded-[3px]"
                      style={{ background: v ? `rgba(15, 102, 71, ${0.12 + 0.88 * (v / max)})` : "#f5f5f4" }}
                    />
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

// Simple key/value table.
export function KV({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="divide-y divide-stone-100 text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-4 py-2">
          <dt className="text-stone-500">{k}</dt>
          <dd className="text-right font-semibold tabular">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export const slices = (rows: { k: string; c?: number; kobo?: number }[], by: "c" | "kobo" = "c") => rows.map((r) => ({ label: nice(r.k), value: Number(r[by] ?? 0) }));
