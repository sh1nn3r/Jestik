import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/app", "/admin", "/watchlist", "/api/"] }],
    sitemap: `${process.env.SITE_URL ?? "https://pinstack.com"}/sitemap.xml`,
  };
}
