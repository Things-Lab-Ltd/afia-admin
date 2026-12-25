# Afia Admin

The Afia team's dashboard: analytics on everything the main app tracks, plus every admin
action (location checks, seller ID checks, suspensions, buyer problems, vendor reports, field agents).

It has no database of its own. Every screen reads the main Afia API (`afia` repo, `backend/`)
through `/api/admin/*`, and the API checks that the signed-in account is an admin on every request.

## Pages

| Insights | |
|---|---|
| Overview | Headline numbers vs the period before, to-do counts, sales/people/sign-up trends, seller funnel |
| Growth | Sign-ups, shops opened, selling shops, products added, seller and online-selling funnels, weekly cohorts, sign-in methods, shop types/status/ID checks, categories, areas |
| Sales | Money through shops, paid sales, online orders, payment methods, in-shop vs online, basket sizes, weekday × hour heatmap, top shops/products, categories, areas, fulfilment, order status |
| Payments | Paid online, success rate, channels, providers, failure reasons, refunds, payout accounts, problems and how they ended |
| Marketplace | Buyer journey (store visit → paid), searches and searches that found nothing, where people search, views and taps, saved shops/wishlists/carts, reviews, posts, discounts, questions, offers, requests |
| Seller tools | Share of shops using staff, shifts, day close, stock counts, expenses, purchases, shop phones; products, credit, notifications; most common shop actions |
| Usage | Daily/weekly/monthly active accounts, visitors, sessions, time in the app, page views, installed app vs browser, devices, top pages |
| Events | Every tracked event by name, per day, latest occurrences, most tapped buttons, sign-ins by method |
| Health | API requests, speed and failures per endpoint per hour, server and browser errors, emails/texts sent and failed, payment webhooks, real-visit page speed (Core Web Vitals) |

| Manage | |
|---|---|
| Verification queue | Physical shops waiting for a location check |
| Shops | Search and filter; shop page with map, owner, ID checks, verify / decline / suspend / lift, activity |
| Users | Every account; person page with shops, staff roles, days active, time in app, recent activity |
| Problems & reports | Buyer problems for Afia to decide, vendor reports, ID checks waiting |
| Agents | Field agents, commission owed and paid, coverage by area |

## Run locally

Needs the main API running (in the `afia` repo: `cd backend && npm run db:start && npm run dev`).

```bash
npm install
API_PROXY_TARGET=http://localhost:4000 npm run dev   # http://localhost:3001
```

Sign in with an admin account of the main app (email + password, or a code sent to the email).

## Settings

| Variable | |
|---|---|
| `API_PROXY_TARGET` | The main API's address, e.g. `https://api.gaafia.ng`. `/api` and `/uploads` are forwarded there, so the sign-in cookie belongs to this site and no CORS setup is needed. |
| `NEXT_PUBLIC_ROOT_DOMAIN` | Where stores live, e.g. `gaafia.ng`, for "Store page" links. |

## Deploy

Any Node host or Vercel: `npm run build`, `npm start` (port 3001). Suggested address: `admin.gaafia.ng`.
Pages send `noindex` and can't be framed by other sites.

The data behind the analytics needs the main API at or after commit `4aa2586` on `develop`
(tracking tables: run `npx prisma migrate deploy` there).
