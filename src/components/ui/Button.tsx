import Link from "next/link";
import { Loader2 } from "lucide-react";
import { cn } from "./cn";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "dark" | "soft";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-brand-700 text-white hover:bg-brand-800 shadow-[0_1px_0_rgb(255_255_255/0.15)_inset,0_1px_2px_rgb(5_37_25/0.3)]",
  secondary: "bg-white text-ink ring-1 ring-inset ring-stone-200 hover:bg-stone-50 hover:ring-stone-300",
  ghost: "text-stone-700 hover:bg-stone-100",
  danger: "bg-white text-red-700 ring-1 ring-inset ring-red-200 hover:bg-red-50",
  dark: "bg-ink text-white hover:bg-stone-800",
  soft: "bg-brand-50 text-brand-800 hover:bg-brand-100",
};

const SIZES: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm gap-1.5 rounded-xl",
  md: "h-11 px-4.5 text-[15px] gap-2 rounded-2xl",
  lg: "h-13 px-6 text-base gap-2 rounded-2xl",
};

const base =
  "inline-flex shrink-0 select-none items-center justify-center font-semibold transition duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50";

interface CommonProps {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  loading,
  icon,
  className,
  children,
  disabled,
  ...props
}: CommonProps & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={cn(base, VARIANTS[variant], SIZES[size], className)} disabled={disabled || loading} {...props}>
      {loading ? <Loader2 className="size-4 animate-spin" /> : icon}
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  icon,
  className,
  children,
  href,
  ...props
}: CommonProps & { href: string } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  const external = /^(https?:|tel:|mailto:)/.test(href);
  const cls = cn(base, VARIANTS[variant], SIZES[size], className);
  if (external) {
    return (
      <a href={href} className={cls} {...props}>
        {icon}
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...props}>
      {icon}
      {children}
    </Link>
  );
}

// Round icon button with an optional caption underneath, like the action row in map apps.
export function ActionButton({
  icon,
  label,
  href,
  onClick,
  primary,
  target,
}: {
  icon: React.ReactNode;
  label: string;
  href?: string;
  onClick?: () => void;
  primary?: boolean;
  target?: string;
}) {
  const circle = cn(
    "flex size-12 items-center justify-center rounded-full transition group-active:scale-95",
    primary ? "bg-brand-700 text-white group-hover:bg-brand-800" : "bg-brand-50 text-brand-800 group-hover:bg-brand-100"
  );
  const content = (
    <>
      <span className={circle}>{icon}</span>
      <span className="text-xs font-semibold text-stone-700">{label}</span>
    </>
  );
  const cls = "group flex min-w-16 flex-col items-center gap-1.5";
  if (href) {
    return (
      <a href={href} target={target} rel={target ? "noopener noreferrer" : undefined} className={cls}>
        {content}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} className={cls}>
      {content}
    </button>
  );
}

export function IconButton({
  label,
  className,
  children,
  ...props
}: { label: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex size-10 shrink-0 items-center justify-center rounded-full text-stone-700 transition hover:bg-stone-100 active:scale-95",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
