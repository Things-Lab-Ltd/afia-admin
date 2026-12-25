"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  Activity,
  BadgeCheck,
  BarChart3,
  CreditCard,
  HeartPulse,
  LayoutDashboard,
  ListTree,
  Loader2,
  LogOut,
  Search,
  ShieldAlert,
  Store,
  TrendingUp,
  UserRound,
  Users,
  Wrench,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { PeriodProvider } from "@/lib/period";
import Logo from "@/components/brand/Logo";
import { cn } from "@/components/ui/cn";

const NAV = [
  {
    group: "Insights",
    items: [
      { href: "/", label: "Overview", icon: LayoutDashboard },
      { href: "/growth", label: "Growth", icon: TrendingUp },
      { href: "/sales", label: "Sales", icon: BarChart3 },
      { href: "/payments", label: "Payments", icon: CreditCard },
      { href: "/marketplace", label: "Marketplace", icon: Search },
      { href: "/tools", label: "Seller tools", icon: Wrench },
      { href: "/usage", label: "Usage", icon: Activity },
      { href: "/events", label: "Events", icon: ListTree },
      { href: "/health", label: "Health", icon: HeartPulse },
    ],
  },
  {
    group: "Manage",
    items: [
      { href: "/queue", label: "Verification queue", icon: BadgeCheck },
      { href: "/shops", label: "Shops", icon: Store },
      { href: "/users", label: "Users", icon: Users },
      { href: "/trust", label: "Problems & reports", icon: ShieldAlert },
      { href: "/agents", label: "Agents", icon: UserRound },
    ],
  },
];

// Every page here needs an Afia admin. The API checks the role on every request too.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading, logout } = useAuth();

  useEffect(() => {
    if (!loading && (!user || user.role !== "ADMIN")) router.replace("/login");
  }, [loading, user, router]);

  if (loading || !user || user.role !== "ADMIN") {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Loader2 className="size-6 animate-spin text-brand-700" />
      </div>
    );
  }

  const active = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <PeriodProvider>
      <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside className="sticky top-0 z-30 bg-ink text-white lg:h-dvh lg:overflow-y-auto">
          <div className="flex h-14 items-center gap-2 px-4 text-xl lg:h-16">
            <Logo tone="light" />
            <span className="rounded-md bg-white/15 px-1.5 py-0.5 text-xs font-bold uppercase tracking-wide">Admin</span>
            <button onClick={logout} className="ml-auto rounded-full p-2 text-white/60 hover:text-white lg:hidden" aria-label="Sign out">
              <LogOut className="size-4" />
            </button>
          </div>
          <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:gap-0 lg:overflow-visible">
            {NAV.map((g) => (
              <div key={g.group} className="contents lg:mb-4 lg:block">
                <p className="hidden px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-white/40 lg:block">{g.group}</p>
                {g.items.map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    className={cn(
                      "flex shrink-0 items-center gap-2.5 rounded-full px-3 py-1.5 text-sm font-medium transition lg:rounded-xl lg:py-2",
                      active(href) ? "bg-white text-ink" : "text-white/70 hover:bg-white/10 hover:text-white"
                    )}
                  >
                    <Icon className="hidden size-4 lg:block" />
                    {label}
                  </Link>
                ))}
              </div>
            ))}
          </nav>
          <div className="hidden border-t border-white/10 p-4 text-sm lg:block">
            <p className="truncate font-semibold">{user.name || "Admin"}</p>
            <p className="truncate text-white/50">{user.email}</p>
            <button onClick={logout} className="mt-2 flex items-center gap-1.5 text-white/60 hover:text-white">
              <LogOut className="size-4" /> Sign out
            </button>
          </div>
        </aside>
        <main className="mx-auto w-full max-w-7xl px-4 py-6 lg:px-8">{children}</main>
      </div>
    </PeriodProvider>
  );
}
