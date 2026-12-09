import type { MetadataRoute } from "next";
import { getCompanyInfoServer } from "@/lib/companySeo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const company = await getCompanyInfoServer();
  const baseUrl = (company.siteUrl || "https://eventora.com.bd").replace(/\/+$/, "");
  const lastModified = new Date();

  const staticRoutes = [
    "",
    "/events",
    "/events/new",
    "/services",
    "/food",
    "/packages",
    "/guest",
    "/guide",
    "/blog",
    "/about",
  ];

  return staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified,
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1.0 : 0.8,
  }));
}
