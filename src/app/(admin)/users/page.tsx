"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import type { UserRow, UsersPage } from "@/lib/analytics";
import { localPhone, relativeDay } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { Badge, Card, Skeleton } from "@/components/ui/Display";
import { Select } from "@/components/ui/Field";
import { Failed, PageHead, dayLabel, num } from "@/components/dash/Dash";

export default function UsersPage() {
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState<{ key: string; rows: UserRow[]; next: string | null; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [more, setMore] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setQuery(q.trim()), 300);
    return () => clearTimeout(t);
  }, [q]);

  const key = `${query}|${role}`;
  const url = (cursor?: string | null) => {
    const p = new URLSearchParams({ limit: "50" });
    if (query) p.set("q", query);
    if (role) p.set("role", role);
    if (cursor) p.set("cursor", cursor);
    return `/api/admin/users?${p}`;
  };

  useEffect(() => {
    let live = true;
    api<UsersPage>(url())
      .then((d) => live && setPage({ key, rows: d.users, next: d.nextCursor, total: d.total }))
      .catch((err) => live && setError(errorMessage(err)));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- url() is built from key's parts
  }, [key]);

  const loadMore = async () => {
    if (!page?.next) return;
    setMore(true);
    try {
      const d = await api<UsersPage>(url(page.next));
      setPage({ ...page, rows: [...page.rows, ...d.users], next: d.nextCursor });
    } finally {
      setMore(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHead title="Users" sub={page ? `${num(page.total)} accounts${query || role ? " match" : ""}` : "Every account: sellers, staff and buyers."} period={false} />
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-stone-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email or phone" className="h-12 w-full rounded-2xl bg-white pl-12 pr-4 ring-1 ring-stone-200 focus:outline-none focus:ring-2 focus:ring-brand-500" />
        </div>
        <Select value={role} onChange={(e) => setRole(e.target.value)} className="sm:w-44">
          <option value="">Everyone</option>
          <option value="OWNER">Regular accounts</option>
          <option value="ADMIN">Afia team</option>
        </Select>
      </div>
      {error && <Failed error={error} />}
      {!page ? (
        <Skeleton className="h-96" />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-stone-500">
              <tr>
                <th className="p-3">Person</th>
                <th className="p-3">Signs in with</th>
                <th className="p-3 text-right">Shops</th>
                <th className="p-3 text-right">Staff in</th>
                <th className="p-3">Joined</th>
                <th className="p-3">Last active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {page.rows.map((u) => (
                <tr key={u.id} className="hover:bg-stone-50">
                  <td className="p-3">
                    <Link href={`/users/${u.id}`} className="block">
                      <p className="font-semibold">
                        {u.name || "—"} {u.role === "ADMIN" && <Badge tone="blue">Afia team</Badge>}
                      </p>
                      <p className="text-xs text-stone-500">{[u.email, localPhone(u.phone)].filter(Boolean).join(" · ")}</p>
                    </Link>
                  </td>
                  <td className="p-3 text-stone-600">{[u.google && "Google", u.password && "Password", u.phone && !u.password && !u.google && "Phone"].filter(Boolean).join(", ") || "Email code"}</td>
                  <td className="p-3 text-right tabular">{u.shops}</td>
                  <td className="p-3 text-right tabular">{u.memberships}</td>
                  <td className="whitespace-nowrap p-3 text-stone-500">{relativeDay(u.createdAt)}</td>
                  <td className="whitespace-nowrap p-3 text-stone-500">{u.lastActive ? dayLabel(u.lastActive.slice(0, 10)) : "—"}</td>
                </tr>
              ))}
              {!page.rows.length && (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-stone-500">No one matches.</td>
                </tr>
              )}
            </tbody>
          </table>
        </Card>
      )}
      {page?.next && (
        <Button variant="secondary" className="w-full" loading={more} onClick={loadMore}>
          Load more
        </Button>
      )}
    </div>
  );
}
