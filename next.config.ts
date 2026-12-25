import type { NextConfig } from "next";

// The admin app talks to the main Afia API through its own address: /api is forwarded to
// API_PROXY_TARGET, so the sign-in cookie belongs to this site and no cross-site setup is needed.
const API_PROXY_TARGET = (process.env.API_PROXY_TARGET || "http://localhost:4000").replace(/\/+$/, "");
if (!/^https?:\/\/[^/]+$/.test(API_PROXY_TARGET)) {
  throw new Error(`API_PROXY_TARGET is "${API_PROXY_TARGET}". Use the API's full address with https://, nothing after it, e.g. https://api.gaafia.ng`);
}

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${API_PROXY_TARGET}/api/:path*` },
      { source: "/uploads/:path*", destination: `${API_PROXY_TARGET}/uploads/:path*` },
    ];
  },
  async headers() {
    // Never shown inside another site, never indexed.
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Referrer-Policy", value: "same-origin" },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
