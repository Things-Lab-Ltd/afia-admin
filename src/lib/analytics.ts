// What the main API's /api/admin/analytics/* endpoints answer.
export type KC = { k: string; c: number; kobo?: number };

export type PeriodNumbers = {
  newUsers: number; activeUsers: number; newShops: number; activeShops: number; gmvKobo: number; sales: number; avgSaleKobo: number;
  storefrontOrders: number; onlinePayments: number; onlineKobo: number; afiaKeptKobo: number; storeViews: number; productViews: number;
  contactTaps: number; shares: number; productsAdded: number; reviews: number; disputes: number; idChecks: number;
};
export type Overview = {
  days: number;
  now: PeriodNumbers;
  before: PeriodNumbers;
  totals: { users: number; shops: number; products: number; customers: number; staff: number; admins: number; gmvKobo: number; sales: number; onlineKobo: number; onlinePayments: number };
};

export type SeriesKey =
  | "signups" | "shops" | "activeUsers" | "activeShops" | "sales" | "gmvKobo" | "storefrontOrders" | "onlinePayments" | "onlineKobo"
  | "storeViews" | "productViews" | "whatsappTaps" | "callTaps" | "directionsTaps" | "shares" | "postVisits" | "searches"
  | "zeroResultSearches" | "productsAdded" | "idChecks";
export type Series = { days: string[]; series: Record<SeriesKey, number[]> };

export type Step = { key: string; label: string; value: number };
export type FunnelData = { people: { users: number; owners: number }; steps: Step[]; online: Step[] };
export type Cohort = { cohort: string; size: number; active: number[] };

export type Breakdowns = {
  paymentMethods: KC[]; sources: KC[];
  signupWays: Record<string, number>;
  shopTypes: KC[]; shopStatus: KC[]; kyc: KC[];
  categories: { k: string; shops: number; kobo: number }[];
  areas: { state: string; area: string; shops: number; kobo: number }[];
  topShops: { id: string; name: string; slug: string; area: string | null; sales: number; kobo: number }[];
  topProducts: { name: string; shop: string; qty: number; kobo: number }[];
  hours: { dow: number; hour: number; c: number }[];
  baskets: KC[]; fulfillment: KC[]; orderStatus: KC[];
  staff: { role: string; status: string; c: number }[];
};

export type Payments = {
  attempts: KC[]; successRate: number | null; channels: KC[]; providers: KC[]; refunds: KC[]; disputes: KC[];
  disputeOutcomes: KC[]; payoutAccounts: KC[]; failureReasons: KC[]; shopsTakingPayments: number;
};

export type Marketplace = {
  searchTerms: { k: string; c: number; zero: number }[];
  zeroResultTerms: KC[];
  searchAreas: { k: string; c: number; zero: number; place: string | null; lat: number | null; lng: number | null }[];
  counts: Record<string, number>;
  offers: KC[]; marketRequests: KC[];
  questions: { asked: number; answered: number; medianAnswerSecs: number | null };
  journey: { steps: Step[]; shoppers: number; checkoutFailed: number; paymentsFailed: number; paymentsAbandoned: number };
};

export type Operations = Record<string, number> & { actions: KC[] };

export type Usage = {
  days: string[];
  series: { visitors: number[]; signedInVisitors: number[]; activeAccounts: number[]; minutes: number[]; pageViews: number[]; sessions: number[] };
  totals: { visitors: number; signedInUsers: number; minutes: number; pageViews: number; sessions: number; avgMinutesPerVisitor: number; avgSessionMinutes: number };
  stickiness: { dau: number; wau: number; mau: number; dauOverMau: number | null };
  platforms: KC[]; devices: KC[];
  pages: { k: string; c: number; visitors: number }[];
};

export type Events = {
  names: { k: string; c: number; people: number }[];
  daily: { days: string[]; values: number[] } | null;
  clicks: { k: string | null; path: string | null; c: number }[];
  logins: { k: string; method: string; c: number }[];
  recent: { name: string; path: string | null; props: Record<string, unknown> | null; platform: string | null; device: string | null; createdAt: string; userId: string | null }[];
};

export type Health = {
  requests: number; errorRate: number | null;
  routes: { k: string; c: number; avg_ms: number; max_ms: number; errors: number; client_errors: number }[];
  slowest: { k: string; c: number; avg_ms: number; max_ms: number; errors: number }[];
  hourly: { h: string; c: number; errors: number; avg_ms: number }[];
  clientErrors: { k: string | null; c: number; last: string; path: string | null }[];
  serverErrors: { k: string | null; c: number; last: string; path: string | null }[];
  sends: Record<string, number>;
  vitals: { k: string; c: number; p50: number | null; p75: number | null }[];
};

export type UserRow = {
  id: string; name: string | null; email: string | null; phone: string | null; role: string; createdAt: string;
  emailVerified: boolean; google: boolean; password: boolean; shops: number; memberships: number; reviews: number; lastActive: string | null;
};
export type UsersPage = { users: UserRow[]; nextCursor: string | null; total: number };
export type UserDetail = {
  user: UserRow;
  shops: { id: string; name: string; slug: string; status: string; kycStatus: string; createdAt: string }[];
  memberships: { role: string; status: string; shop: { id: string; name: string } }[];
  activeDays: string[];
  storefrontOrders: number;
  events: Events["recent"];
  usage: { minutes: number; pageViews: number; sessions: number; days: number; platforms: string[] | null; devices: string[] | null };
};
