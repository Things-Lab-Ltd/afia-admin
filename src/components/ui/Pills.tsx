import { cn } from "./cn";

// Filters and ranges as pills: they wrap on a narrow phone instead of squeezing, and sit in a row on desktop.
export function Pills<T extends string>({
  value,
  onChange,
  options,
  label = "Show",
  className,
}: {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: React.ReactNode; count?: number }[];
  label?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "flex h-9 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition",
            value === o.value ? "bg-ink text-white" : "bg-white text-stone-600 ring-1 ring-stone-900/10 hover:ring-stone-900/25"
          )}
        >
          {o.label}
          {o.count != null && <span className={cn("tabular", value === o.value ? "text-white/60" : "text-stone-400")}>{o.count}</span>}
        </button>
      ))}
    </div>
  );
}
