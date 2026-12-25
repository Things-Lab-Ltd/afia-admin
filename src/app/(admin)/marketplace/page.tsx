"use client";

import { useApi } from "@/lib/useApi";
import { usePeriod } from "@/lib/period";
import type { Marketplace, Series } from "@/lib/analytics";
import { TrendChart } from "@/components/charts/Charts";
import { Failed, Funnel, Grid, KV, Loading, PageHead, Panel, RankList, Stat, minutes, nice, num, points } from "@/components/dash/Dash";

export default function MarketplacePage() {
  const { days } = usePeriod();
  const m = useApi<Marketplace>(`/api/admin/analytics/marketplace?days=${days}`);
  const s = useApi<Series>(`/api/admin/analytics/series?days=${days}`);
  const d = m.data;
  const c = d?.counts ?? {};
  const sum = (k: keyof Series["series"]) => (s.data?.series[k] ?? []).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-6">
      <PageHead title="Marketplace" sub="What buyers look for, what they find, and how they reach shops." />
      {m.error && <Failed error={m.error} />}
      {s.data && (
        <Grid>
          <Stat label="Map searches" value={sum("searches")} sub={`${num(sum("zeroResultSearches"))} found nothing`} />
          <Stat label="Store page views" value={sum("storeViews")} />
          <Stat label="Product views" value={sum("productViews")} />
          <Stat label="Daily post visits" value={sum("postVisits")} />
          <Stat label="WhatsApp taps" value={sum("whatsappTaps")} />
          <Stat label="Call taps" value={sum("callTaps")} />
          <Stat label="Directions taps" value={sum("directionsTaps")} />
          <Stat label="Shares" value={sum("shares")} />
        </Grid>
      )}
      <Panel title="Buyer journey" sub="From looking to paying: how many times each step happened in this period">
        {d ? (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
            <Funnel steps={d.journey.steps} />
            <KV
              rows={[
                ["People who added to a cart", num(d.journey.shoppers)],
                ["Checkouts that failed", num(d.journey.checkoutFailed)],
                ["Online payments failed", num(d.journey.paymentsFailed)],
                ["Online payments abandoned", num(d.journey.paymentsAbandoned)],
              ]}
            />
          </div>
        ) : (
          <Loading h="h-48" />
        )}
      </Panel>
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Searches per day" sub="Faint line: searches that found nothing">
          {s.data ? <TrendChart data={points(s.data.days, s.data.series.searches, s.data.series.zeroResultSearches)} format="count" name="Searches" previousName="Found nothing" /> : <Loading />}
        </Panel>
        <Panel title="Store and product views per day" sub="Faint line: product views">
          {s.data ? <TrendChart data={points(s.data.days, s.data.series.storeViews, s.data.series.productViews)} format="count" name="Store views" previousName="Product views" /> : <Loading />}
        </Panel>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Top searches">{d ? <RankList rows={d.searchTerms.map((r) => ({ label: `“${r.k}”`, sub: r.zero ? `${r.zero} found nothing` : undefined, value: r.c }))} limit={25} /> : <Loading />}</Panel>
        <Panel title="Searched, found nothing" sub="Shops and products to bring on">{d ? <RankList rows={d.zeroResultTerms.map((r) => ({ label: `“${r.k}”`, value: r.c }))} limit={25} empty="Every search found something." /> : <Loading />}</Panel>
        <Panel title="Where people search" sub="2 km squares, named after the nearest shop area">{d ? <RankList
              rows={d.searchAreas.map((r) => ({
                label: r.place ?? (r.lat != null ? `Around ${r.lat}, ${r.lng}` : r.k),
                sub: r.zero ? `${r.zero} found nothing` : undefined,
                value: r.c,
                href: r.lat != null ? `https://www.openstreetmap.org/?mlat=${r.lat}&mlon=${r.lng}#map=14/${r.lat}/${r.lng}` : undefined,
              }))}
              limit={25}
            /> : <Loading />}</Panel>
        <Panel title="Buyers">
          {d ? (
            <KV
              rows={[
                ["Saved shops", num(c.saved_shops)],
                ["Follows", num(c.follows)],
                ["Wishlist items", num(c.wishlist)],
                ["Carts saved to accounts", num(c.saved_carts)],
                ["Carts open now", num(c.active_carts)],
                ["Phones with notifications on", `${num(c.push_devices)} (${num(c.push_users)} people)`],
              ]}
            />
          ) : (
            <Loading />
          )}
        </Panel>
        <Panel title="Shops reaching buyers">
          {d ? (
            <KV
              rows={[
                ["Reviews", `${num(c.reviews)}${c.avg_rating ? ` · ${Number(c.avg_rating).toFixed(1)}★` : ""}`],
                ["Daily posts", num(c.daily_posts)],
                ["Daily posts shared", num(c.daily_posts_shared)],
                ["Discount code uses", num(c.discount_uses)],
                ["Flash sales", num(c.flash_sales)],
                ["Pay-small-small orders", num(c.layaway_orders)],
                ["Deliveries", `${num(c.deliveries)} (${num(c.delivered)} delivered)`],
                ["Referrals", `${num(c.referrals)} (${num(c.referrals_qualified)} qualified)`],
              ]}
            />
          ) : (
            <Loading />
          )}
        </Panel>
        <Panel title="Questions, offers and requests">
          {d ? (
            <div className="space-y-4">
              <KV
                rows={[
                  ["Questions asked", num(d.questions.asked)],
                  ["Answered", num(d.questions.answered)],
                  ["Typical answer time", d.questions.medianAnswerSecs == null ? "—" : d.questions.medianAnswerSecs < 60 ? `${d.questions.medianAnswerSecs}s` : minutes(Math.round(d.questions.medianAnswerSecs / 60))],
                ]}
              />
              <RankList rows={d.offers.map((r) => ({ label: `Offers: ${nice(r.k)}`, value: r.c }))} empty="No price offers yet." />
              <RankList rows={d.marketRequests.map((r) => ({ label: `Requests: ${nice(r.k)}`, value: r.c }))} empty="No market requests yet." />
            </div>
          ) : (
            <Loading />
          )}
        </Panel>
      </div>
    </div>
  );
}
