import type { MetadataRoute } from "next";
import { getCompanyInfoServer } from "@/lib/companySeo";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const company = await getCompanyInfoServer();
  const baseUrl = (company.siteUrl || "https://eventora.com.bd").replace(/\/+$/, "");
  const allowIndex = company.robotsIndex !== false;

  return {
    rules: allowIndex
      ? [
          {
            userAgent: "*",
            allow: "/",
            disallow: ["/admin", "/dashboard", "/payment", "/rsvp", "/guest/"],
          },
        ]
      : [
          {
            userAgent: "*",
            disallow: "/",
          },
        ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
