import type { MetadataRoute } from "next";
import { localizePath } from "@/lib/i18n/config";
import { services, site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/services", ...services.map((s) => `/services/${s.slug}`), "/buy-sell", "/about", "/quote", "/contact"];
  const abs = (p: string) => new URL(p, site.url).toString();

  return paths.flatMap((p) => {
    const languages = { en: abs(localizePath("en", p)), ar: abs(localizePath("ar", p)) };
    const priority = p === "/" ? 1 : p === "/quote" ? 0.9 : p.startsWith("/services/") ? 0.8 : 0.7;
    return (["en", "ar"] as const).map((l) => ({
      url: languages[l],
      changeFrequency: "monthly" as const,
      priority,
      alternates: { languages },
    }));
  });
}
