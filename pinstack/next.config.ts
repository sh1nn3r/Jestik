import type { NextConfig } from "next";

/** Ask Chris (the watch desk) runs at ASK_CHRIS_ORIGIN and is served at /app. */
const ASK_CHRIS = (process.env.ASK_CHRIS_ORIGIN ?? "https://ask.gethalf.net").replace(/\/$/, "");

const nextConfig: NextConfig = {
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/app", destination: `${ASK_CHRIS}/` },
        { source: "/app/:path*", destination: `${ASK_CHRIS}/:path*` },
      ],
      afterFiles: [],
      // Ask Chris calls root paths (/api/evaluate, /login, /whatsapp, ...). Anything this site
      // doesn't serve itself is passed through to it.
      fallback: [{ source: "/:path*", destination: `${ASK_CHRIS}/:path*` }],
    };
  },
  async redirects() {
    // Ask Chris links back to "/?tab=..." or "/?chris=1"; send those to /app instead of the public home.
    return [
      { source: "/", has: [{ type: "query", key: "tab" }], destination: "/app", permanent: false },
      { source: "/", has: [{ type: "query", key: "chris" }], destination: "/app", permanent: false },
    ];
  },
  cacheComponents: true,
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "nyyhlmenmsmvmzdowtpp.supabase.co", pathname: "/storage/v1/object/public/**" },
      { protocol: "https", hostname: "cdn.shopify.com" },
    ],
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
