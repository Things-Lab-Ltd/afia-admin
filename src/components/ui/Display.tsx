import { cn } from "./cn";

export function Card({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    // A background passed in replaces the default white (plain class order can't be relied on to win).
    <div className={cn("rounded-3xl shadow-soft ring-1 ring-stone-900/5", !/(^|\s)bg-/.test(className ?? "") && "bg-white", className)} {...props}>
      {children}
    </div>
  );
}

// Lists of items on wide dashboard pages: one column on phones and laptops, then two, then three on
// big screens, so cards never stretch into long strips. Every list page uses this same grid.
export const CARD_GRID = "grid items-start gap-3 xl:grid-cols-2 min-[106rem]:grid-cols-3 [&>*]:min-w-0";
// One item in a CARD_GRID when it's a plain row (a link or a line), styled as its own card.
export const ROW_CARD = "rounded-3xl bg-white shadow-soft ring-1 ring-stone-900/5";

type Tone = "green" | "amber" | "red" | "stone" | "blue" | "dark";
const TONES: Record<Tone, string> = {
  green: "bg-brand-50 text-brand-800 ring-brand-600/15",
  amber: "bg-marigold-50 text-marigold-700 ring-marigold-500/20",
  red: "bg-red-50 text-red-700 ring-red-600/15",
  stone: "bg-stone-100 text-stone-600 ring-stone-500/10",
  blue: "bg-sky-50 text-sky-700 ring-sky-600/15",
  dark: "bg-ink/80 text-white ring-white/10 backdrop-blur",
};

export function Badge({ tone = "stone", icon, children, className }: { tone?: Tone; icon?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset", TONES[tone], className)}>
      {icon}
      {children}
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-2xl bg-stone-200/70", className)} />;
}

export function EmptyState({
  icon,
  title,
  body,
  action,
  className,
}: {
  icon: React.ReactNode;
  title: string;
  body?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center px-6 py-12 text-center", className)}>
      <div className="flex size-16 items-center justify-center rounded-3xl bg-brand-50 text-brand-700">{icon}</div>
      <h3 className="mt-4 text-lg font-semibold">{title}</h3>
      {body && <p className="mt-1 max-w-xs text-sm text-stone-500">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

// Initial-letter avatar with a colour picked from the name, or the logo when there is one.
const AVATAR_COLORS = [
  "bg-brand-100 text-brand-800",
  "bg-marigold-100 text-marigold-700",
  "bg-sky-100 text-sky-800",
  "bg-rose-100 text-rose-800",
  "bg-violet-100 text-violet-800",
  "bg-lime-100 text-lime-800",
];

export const avatarColor = (name: string) =>
  AVATAR_COLORS[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % AVATAR_COLORS.length];

export function Avatar({ name, src, className }: { name: string; src?: string | null; className?: string }) {
  return (
    <div className={cn("flex shrink-0 items-center justify-center overflow-hidden rounded-2xl font-display font-semibold", !src && avatarColor(name), className)}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="size-full object-cover" />
      ) : (
        name.trim().charAt(0).toUpperCase()
      )}
    </div>
  );
}

export function ProductThumb({ src, name, className }: { src?: string | null; name: string; className?: string }) {
  return (
    <div className={cn("overflow-hidden bg-stone-100", className)}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={name} className="size-full object-cover" loading="lazy" />
      ) : (
        <div className="flex size-full items-center justify-center font-display text-2xl font-semibold text-stone-300">
          {name.charAt(0).toUpperCase()}
        </div>
      )}
    </div>
  );
}
