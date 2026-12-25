import { cn } from "./cn";

export const inputClass =
  "block w-full rounded-2xl border-0 bg-white px-4 py-3 text-[15px] text-ink ring-1 ring-inset ring-stone-200 placeholder:text-stone-400 transition focus:outline-none focus:ring-2 focus:ring-brand-500 disabled:bg-stone-50 aria-invalid:ring-2 aria-invalid:ring-red-400";

export function Field({
  label,
  hint,
  error,
  htmlFor,
  children,
  className,
  optional,
}: {
  label: string;
  hint?: string;
  error?: string | null;
  htmlFor?: string;
  children: React.ReactNode;
  className?: string;
  optional?: boolean;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-1.5 flex items-baseline justify-between text-sm font-semibold text-stone-800">
        {label}
        {optional && <span className="text-xs font-normal text-stone-400">Optional</span>}
      </label>
      {children}
      {error ? (
        <p className="mt-1.5 text-sm text-red-700">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-sm text-stone-500">{hint}</p>
      ) : null}
    </div>
  );
}

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(inputClass, className)} {...props} />;
}

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(inputClass, "resize-none", className)} {...props} />;
}

export function Select({ className, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        inputClass,
        "appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2220%22 height=%2220%22 fill=%22none%22 stroke=%22%2378716c%22 stroke-width=%222%22 viewBox=%220 0 24 24%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:18px] bg-[right_14px_center] bg-no-repeat pr-10",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}

// Naira amount input: ₦ prefix, numeric keyboard.
// `compact` is for tables; `wrapperClassName` sizes it inside flex rows.
export function MoneyInput({
  className,
  wrapperClassName,
  compact,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { compact?: boolean; wrapperClassName?: string }) {
  return (
    <div className={cn("relative", wrapperClassName)}>
      <span className={cn("pointer-events-none absolute top-1/2 -translate-y-1/2 font-semibold text-stone-400", compact ? "left-2.5 text-sm" : "left-4")}>₦</span>
      <input inputMode="decimal" className={cn(inputClass, "tabular", compact ? "h-9 rounded-xl py-1.5 pl-6 pr-2 text-sm" : "pl-9", className)} {...props} />
    </div>
  );
}

// Segmented control, e.g. "Show price | Call for price".
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  className,
  tight,
}: {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string; icon?: React.ReactNode }[];
  className?: string;
  // Many options on a phone: smaller padding, labels kept on one line.
  tight?: boolean;
}) {
  return (
    <div className={cn("flex rounded-2xl bg-stone-100 p-1", className)} role="radiogroup">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-semibold transition",
            tight ? "whitespace-nowrap px-1.5 sm:px-3" : "px-3",
            value === o.value ? "bg-white text-ink shadow-soft" : "text-stone-500 hover:text-stone-800"
          )}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  );
}

// − 3 + quantity stepper.
export function Stepper({
  value,
  onChange,
  min = 0,
  max = 100000,
  size = "md",
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  size?: "sm" | "md";
}) {
  const btn = cn(
    "flex items-center justify-center rounded-full bg-white text-lg font-semibold text-stone-700 ring-1 ring-stone-200 transition hover:bg-stone-50 active:scale-95 disabled:opacity-40",
    size === "sm" ? "size-8" : "size-10"
  );
  return (
    <div className="inline-flex items-center gap-2">
      <button type="button" className={btn} onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label="Decrease">
        −
      </button>
      <input
        value={value}
        onChange={(e) => {
          const n = Number(e.target.value.replace(/\D/g, ""));
          onChange(Math.min(max, Math.max(min, Number.isFinite(n) ? n : min)));
        }}
        inputMode="numeric"
        className={cn("w-12 rounded-lg bg-transparent text-center font-semibold tabular focus:outline-none", size === "sm" && "w-9 text-sm")}
        aria-label="Quantity"
      />
      <button type="button" className={btn} onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label="Increase">
        +
      </button>
    </div>
  );
}

// A switch with its words beside it. Use Toggle alone only when the label is already on screen.
export function ToggleRow({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{label}</p>
        {hint && <p className="text-sm text-stone-500">{hint}</p>}
      </div>
      <Toggle checked={checked} onChange={onChange} label={label} />
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn("relative h-7 w-12 shrink-0 rounded-full transition", checked ? "bg-brand-600" : "bg-stone-300")}
    >
      <span className={cn("absolute top-1 size-5 rounded-full bg-white shadow transition-all", checked ? "left-6" : "left-1")} />
    </button>
  );
}
