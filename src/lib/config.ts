// Requests go to this site's own /api, which forwards to the main Afia API (see next.config.ts).
export const API_URL = "";

export const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000";
const PROTOCOL = ROOT_DOMAIN.startsWith("localhost") ? "http" : "https";

export const storeUrl = (shop: { slug: string; subdomain?: string | null }) =>
  shop.subdomain ? `${PROTOCOL}://${shop.subdomain}.${ROOT_DOMAIN}` : `${PROTOCOL}://${ROOT_DOMAIN}/s/${shop.slug}`;
export const mainUrl = (path = "/") => `${PROTOCOL}://${ROOT_DOMAIN}${path}`;
