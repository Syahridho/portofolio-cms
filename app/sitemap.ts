import type { MetadataRoute } from "next";

import { getUserProjects } from "@/services/project.service";
import { generateProjectSlug } from "@/lib/utils";

const siteUrl = "https://syahridho.my.id";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = ["", "/projects", "/certificates", "/certificates/all", "/contact"];

  const routes: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
  }));

  try {
    const data = await getUserProjects();
    const items = data?.items || [];

    const projectRoutes: MetadataRoute.Sitemap = items.map((project) => {
      const title =
        typeof project.title === "string"
          ? project.title
          : (project.title as { id?: string; en?: string })?.id ||
            (project.title as { id?: string; en?: string })?.en ||
            "";

      return {
        url: `${siteUrl}/projects/${generateProjectSlug(title, project.id)}`,
        lastModified: new Date(),
      };
    });

    return [...routes, ...projectRoutes];
  } catch {
    return routes;
  }
}