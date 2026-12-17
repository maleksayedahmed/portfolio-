import type { MetadataRoute } from "next";
import { getPortfolioData } from "@/lib/store";

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const data = await getPortfolioData();
  const projectEntries: MetadataRoute.Sitemap = data.projects
    .filter((p) => p.isPublished)
    .map((p) => ({
      url: `${siteUrl}/projects/${p.slug}`,
      lastModified: new Date(data.updatedAt),
      changeFrequency: "monthly",
      priority: 0.8,
    }));

  return [
    {
      url: siteUrl,
      lastModified: new Date(data.updatedAt),
      changeFrequency: "weekly",
      priority: 1,
    },
    ...projectEntries,
  ];
}
