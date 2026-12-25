"use client";

import { useCallback, useEffect, useState } from "react";
import { Search, Store } from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import type { AdminShopRow as Row, ShopStatus, StoreType } from "@/lib/types";
import AdminShopRow from "@/components/admin/AdminShopRow";
import { Button } from "@/components/ui/Button";
import { Card, EmptyState, Skeleton } from "@/components/ui/Display";
import { Select } from "@/components/ui/Field";

type Page = { shops: Row[]; nextCursor: string | null };

export default function AdminShops({ queue = false }: { queue?: boolean }) {
  const [status, setStatus] = useState<ShopStatus | "">("");
  const [type, setType] = useState<StoreType | "">("");
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [rows, setRows] = useState<Row[] | null>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);

  // Debounce typing so each keystroke doesn't hit the API.
  useEffect(() => {
    const t = setTimeout(() => setQuery(q.trim()), 300);
    return () => clearTimeout(t);
  }, [q]);

  const fetchPage = useCallback(
    (after: string | null) => {
      const params = new URLSearchParams({ limit: "30" });
      if (queue) params.set("queue", "1");
      else {
        if (status) params.set("status", status);
        if (type) params.set("type", type);
        if (query) params.set("q", query);
      }
      if (after) params.set("cursor", after);
      return api<Page>(`/api/admin/shops?${params}`, { auth: true });
    },
    [queue, status, type, query]
  );

  useEffect(() => {
    let cancelled = false;
    fetchPage(null)
      .then((d) => {
        if (cancelled) return;
        setRows(d.shops);
        setCursor(d.nextCursor);
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err));
      });
    return () => {
      cancelled = true;
    };
  }, [fetchPage]);

  const more = async () => {
    if (!cursor) return;
    setLoadingMore(true);
    try {
      const d = await fetchPage(cursor);
      setRows((r) => [...(r ?? []), ...d.shops]);
      setCursor(d.nextCursor);
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-bold">{queue ? "Verification queue" : "All shops"}</h1>
        <p className="text-stone-500">
          {queue
            ? "Physical shops waiting for a location check, oldest first. Check the pin, shop-front photo and in-market details."
            : "Search by shop name, link or owner phone."}
        </p>
      </div>

      {!queue && (
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-stone-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search shops"
              className="h-12 w-full rounded-2xl bg-white pl-12 pr-4 ring-1 ring-stone-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <Select value={status} onChange={(e) => setStatus(e.target.value as ShopStatus | "")} className="sm:w-44">
            <option value="">Any status</option>
            <option value="UNVERIFIED">Unverified</option>
            <option value="VERIFIED">Verified</option>
            <option value="SUSPENDED">Suspended</option>
          </Select>
          <Select value={type} onChange={(e) => setType(e.target.value as StoreType | "")} className="sm:w-44">
            <option value="">Any type</option>
            <option value="PHYSICAL">Physical</option>
            <option value="ONLINE">Online</option>
          </Select>
        </div>
      )}

      {error && <p className="rounded-2xl bg-red-50 p-3 text-red-700">{error}</p>}

      {rows === null ? (
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-18" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <EmptyState className="mt-10" icon={<Store className="size-7" />} title={queue ? "Queue is clear" : "No shops match"} />
      ) : (
        <Card className="divide-y divide-stone-100">
          {rows.map((s) => (
            <AdminShopRow key={s.id} shop={s} />
          ))}
        </Card>
      )}
      {cursor && (
        <Button variant="secondary" className="w-full" loading={loadingMore} onClick={more}>
          Load more
        </Button>
      )}
    </div>
  );
}
