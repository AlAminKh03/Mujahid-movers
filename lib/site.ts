// Language-neutral business data. All visible text lives in lib/i18n/{en,ar}.ts.
import type { Dict } from "./i18n/en";

export const site = {
  name: "Mujahid Moving",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.mujahidmovers.com",
  phones: [
    { key: "primary", display: "+974 6669 9806", e164: "+97466699806", whatsapp: true },
  ],
  whatsapp: "97466699806",
  // Public contact email shown on the site. Leave empty to hide it.
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "",
} as const;

export const primaryPhone = site.phones[0];

export type IconName = "home" | "building" | "package" | "hammer" | "dolly" | "truck" | "repeat";

export const services = [
  { slug: "house-villa-flat-moving", icon: "home" },
  { slug: "office-moving", icon: "building" },
  { slug: "packing-wrapping", icon: "package" },
  { slug: "furniture-carpentry", icon: "hammer" },
  { slug: "loading-unloading", icon: "dolly" },
  { slug: "transportation", icon: "truck" },
] as const satisfies readonly { slug: keyof Dict["services"]; icon: IconName }[];

export type ServiceSlug = (typeof services)[number]["slug"];

/** Services merged with their text in the given language. */
export function localizedServices(t: Dict) {
  return services.map((s) => ({ ...s, ...t.services[s.slug] }));
}

export function isServiceSlug(s: string): s is ServiceSlug {
  return services.some((x) => x.slug === s);
}

export const sizeKeys = ["items", "studio", "1bhk", "2bhk", "3bhk", "4bhk", "villa", "office", "warehouse"] as const satisfies readonly (keyof Dict["sizes"])[];
export const extraKeys = ["packing", "wrapping", "glass", "carpentry", "removal", "labour"] as const satisfies readonly (keyof Dict["extras"])[];

export const navItems = [
  { href: "/", key: "home" },
  { href: "/services", key: "services" },
  { href: "/buy-sell", key: "buySell" },
  { href: "/about", key: "about" },
  { href: "/contact", key: "contact" },
] as const satisfies readonly { href: string; key: keyof Dict["nav"] }[];
