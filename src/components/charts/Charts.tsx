"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ComposedChart, Line, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useSyncExternalStore } from "react";
import { money } from "@/lib/format";

// Phones: the money axis would take a third of the chart, so it's left out there; tapping a
// point still shows the exact amount.
const NARROW = "(max-width: 639px)";
const useNarrow = () =>
  useSyncExternalStore(
    (on) => {
      const m = window.matchMedia(NARROW);
      m.addEventListener("change", on);
      return () => m.removeEventListener("change", on);
    },
    () => window.matchMedia(NARROW).matches,
    () => false
  );

// Afia's chart colours: the brand greens for money in, marigold for what stands out, stone for
// the period before. Kept few so every colour means something.
export const CHART = {
  green: "#0f6647",
  greenLight: "#47b787",
  deep: "#052519",
  marigold: "#fbb53c",
  marigoldDeep: "#b45309",
  red: "#b91c1c",
  grid: "#e7e5e4",
  muted: "#a8a29e",
  palette: ["#052519", "#0f6647", "#47b787", "#fbb53c", "#b45309", "#d6d3d1"],
};

const tick = { fontSize: 11, fill: "#78716c", fontVariantNumeric: "tabular-nums" };

export type Format = "money" | "count";
const show = (v: number, format: Format) => (format === "money" ? money(v) : v.toLocaleString("en-NG"));

// Round, readable axis steps (1, 2, 2.5, 5 × 10ⁿ) so the labels are whole amounts like ₦500,000.
const niceMax = (max: number) => {
  if (max <= 0) return 1;
  const pow = 10 ** Math.floor(Math.log10(max));
  const step = [1, 2, 2.5, 5, 10].find((s) => s * pow >= max) ?? 10;
  return step * pow;
};
const ticksFor = (max: number, format: Format) => {
  // Money is in kobo: round to whole naira steps.
  const top = format === "money" ? niceMax(max / 100) * 100 : Math.max(niceMax(max), 4);
  return [0, top / 4, top / 2, (top * 3) / 4, top].map((t) => (format === "count" ? Math.round(t) : t));
};

function Tip({ active, payload, label, format, labels }: { active?: boolean; payload?: { dataKey?: string | number; value?: number; color?: string; payload?: Record<string, unknown> }[]; label?: string; format: Format; labels: Record<string, string> }) {
  if (!active || !payload?.length) return null;
  const title = (payload[0].payload?.title as string) ?? label;
  return (
    <div className="min-w-44 rounded-2xl bg-ink px-3.5 py-3 text-white shadow-float">
      <p className="text-xs text-stone-400">{title}</p>
      <dl className="mt-1.5 space-y-1">
        {payload.map((p) => (
          <div key={String(p.dataKey)} className="flex items-center justify-between gap-4 text-sm">
            <dt className="flex items-center gap-1.5 text-stone-300">
              <span className="size-2 rounded-full" style={{ background: p.color }} />
              {labels[String(p.dataKey)] ?? String(p.dataKey)}
            </dt>
            <dd className="font-medium tabular">{show(Number(p.value ?? 0), format)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export type Point = { label: string; title?: string; value: number; previous?: number };

// This period as a filled line, the period before as a faint dashed line behind it.
export function TrendChart({ data, format = "money", color = CHART.green, name = "This period", previousName = "Period before", height = 280 }: { data: Point[]; format?: Format; color?: string; name?: string; previousName?: string; height?: number }) {
  const max = Math.max(1, ...data.map((d) => Math.max(d.value, d.previous ?? 0)));
  const ticks = ticksFor(max, format);
  const hasPrevious = data.some((d) => d.previous != null);
  const id = `fill-${color.slice(1)}`;
  const narrow = useNarrow();
  const axisWidth = narrow ? 0 : Math.min(110, 14 + show(ticks[4], format).length * 7);
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.22} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={CHART.grid} strokeDasharray="3 4" vertical={false} />
          <XAxis dataKey="label" tick={tick} tickLine={false} axisLine={false} minTickGap={18} tickMargin={10} />
          <YAxis hide={narrow} width={axisWidth} tick={tick} tickLine={false} axisLine={false} ticks={ticks} domain={[0, ticks[4]]} tickFormatter={(v: number) => show(v, format)} />
          <Tooltip cursor={{ stroke: CHART.muted, strokeDasharray: "3 3" }} content={<Tip format={format} labels={{ value: name, previous: previousName }} />} />
          {hasPrevious && <Line type="monotone" dataKey="previous" stroke={CHART.muted} strokeWidth={1.5} strokeDasharray="4 4" dot={false} activeDot={false} isAnimationActive={false} />}
          <Area isAnimationActive={false} type="monotone" dataKey="value" stroke={color} strokeWidth={2.25} fill={`url(#${id})`} activeDot={{ r: 5, strokeWidth: 2, stroke: "#fff", fill: color }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// Money in (sales) and out (expenses) as bars per period, profit as a line across them.
export function InOutChart({ data, height = 280, withProfit }: { data: { label: string; title?: string; sales: number; expenses: number; profit?: number }[]; height?: number; withProfit: boolean }) {
  const max = Math.max(1, ...data.map((d) => Math.max(d.sales, d.expenses)));
  const min = Math.min(0, ...data.map((d) => d.profit ?? 0));
  const ticks = ticksFor(max, "money");
  const narrow = useNarrow();
  const axisWidth = narrow ? 0 : Math.min(110, 14 + money(ticks[4]).length * 7);
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barGap={2}>
          <CartesianGrid stroke={CHART.grid} strokeDasharray="3 4" vertical={false} />
          <XAxis dataKey="label" tick={tick} tickLine={false} axisLine={false} minTickGap={18} tickMargin={10} />
          <YAxis hide={narrow} width={axisWidth} tick={tick} tickLine={false} axisLine={false} domain={[min < 0 ? min : 0, ticks[4]]} ticks={min < 0 ? undefined : ticks} tickFormatter={(v: number) => money(v)} />
          <Tooltip cursor={{ fill: "rgb(23 21 15 / 0.04)" }} content={<Tip format="money" labels={{ sales: "Sales", expenses: "Expenses", profit: "Profit" }} />} />
          <Bar isAnimationActive={false} dataKey="sales" fill={CHART.green} radius={[6, 6, 0, 0]} maxBarSize={28} />
          <Bar isAnimationActive={false} dataKey="expenses" fill={CHART.marigold} radius={[6, 6, 0, 0]} maxBarSize={28} />
          {withProfit && <Line type="monotone" dataKey="profit" stroke={CHART.deep} strokeWidth={2} dot={false} activeDot={{ r: 4, fill: CHART.deep, stroke: "#fff", strokeWidth: 2 }} />}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

// A tiny line with no axes, for the trend inside a figure card.
export function Spark({ values, color = CHART.green, height = 44 }: { values: number[]; color?: string; height?: number }) {
  const data = values.map((value, i) => ({ i, value }));
  const id = `spark-${color.slice(1)}`;
  return (
    <div style={{ height }} className="w-full" aria-hidden>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.25} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area type="monotone" dataKey="value" stroke={color} strokeWidth={1.75} fill={`url(#${id})`} isAnimationActive={false} dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export type Slice = { label: string; value: number; color?: string };

// A ring with the total in the middle and every part listed beside it with its exact amount.
export function Donut({ slices, format = "money", centerLabel = "Total" }: { slices: Slice[]; format?: Format; centerLabel?: string }) {
  const total = slices.reduce((n, s) => n + s.value, 0);
  const coloured = slices.map((s, i) => ({ ...s, color: s.color ?? CHART.palette[i % CHART.palette.length] }));
  return (
    // Ring beside its list when the card is wide enough, above it when it isn't.
    <div className="@container">
    <div className="grid items-center gap-5 @[28rem]:grid-cols-[10rem_minmax(0,1fr)]">
      <div className="relative mx-auto size-40">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={total ? coloured : [{ label: "None", value: 1, color: CHART.grid }]} dataKey="value" nameKey="label" innerRadius="68%" outerRadius="100%" paddingAngle={total ? 1.5 : 0} stroke="none" isAnimationActive={false}>
              {(total ? coloured : [{ color: CHART.grid }]).map((s, i) => (
                <Cell key={i} fill={s.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-content-center px-6 text-center">
          <p className="text-[11px] font-medium uppercase tracking-wider text-stone-500">{centerLabel}</p>
          <p className="mt-0.5 break-all text-sm font-semibold tabular text-ink">{show(total, format)}</p>
        </div>
      </div>
      <ul className="min-w-0 space-y-2.5">
        {coloured.map((s) => (
          <li key={s.label} className="flex items-center gap-2.5 text-sm">
            <span className="size-2.5 shrink-0 rounded-[3px]" style={{ background: s.color }} />
            <span className="min-w-0 flex-1 truncate text-stone-600">{s.label}</span>
            <span className="w-9 shrink-0 text-right text-xs tabular text-stone-400">{total ? Math.round((s.value / total) * 100) : 0}%</span>
            <span className="shrink-0 text-right font-medium tabular">{show(s.value, format)}</span>
          </li>
        ))}
      </ul>
    </div>
    </div>
  );
}

// Upright bars, the biggest one picked out in marigold (e.g. the busiest hour).
export function Bars({ data, format = "count", height = 200, highlight = true, name = "Sales" }: { data: { label: string; title?: string; value: number }[]; format?: Format; height?: number; highlight?: boolean; name?: string }) {
  const max = Math.max(0, ...data.map((d) => d.value));
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
          <XAxis dataKey="label" tick={tick} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={8} tickMargin={8} />
          <YAxis hide domain={[0, Math.max(1, max)]} />
          <Tooltip cursor={{ fill: "rgb(23 21 15 / 0.04)" }} content={<Tip format={format} labels={{ value: name }} />} />
          <Bar isAnimationActive={false} dataKey="value" radius={[5, 5, 0, 0]} maxBarSize={22}>
            {data.map((d, i) => (
              <Cell key={i} fill={highlight && d.value === max && max > 0 ? CHART.marigold : CHART.green} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
