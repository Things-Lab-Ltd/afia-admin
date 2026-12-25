import { cn } from "./cn";

// A money amount on one line that shrinks to fit its box instead of wrapping or being cut, so
// ₦18,777,500.50 is never split across lines. `max` is the size when there's room.
// Font size = box width ÷ (characters × average glyph width), capped at max.
export default function FitAmount({ children, max = "2.25rem", className }: { children: string; max?: string; className?: string }) {
  const em = children.length * 0.64;
  return (
    <div className="@container min-w-0">
      <p className={cn("whitespace-nowrap font-display font-semibold leading-tight tabular", className)} style={{ fontSize: `min(${max}, calc(100cqw / ${em.toFixed(2)}))` }}>
        {children}
      </p>
    </div>
  );
}
