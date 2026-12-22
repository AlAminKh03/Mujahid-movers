// Shared by server and client code. No server-only imports here.

export const locales = ["en", "ar"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const hasLocale = (l: string): l is Locale => (locales as readonly string[]).includes(l);
export const dirOf = (l: Locale) => (l === "ar" ? "rtl" : "ltr");

/** "/services" -> "/services" (en) or "/ar/services" (ar). English URLs have no prefix. */
export function localizePath(lang: Locale, path: string) {
  if (lang === defaultLocale) return path;
  return path === "/" ? `/${lang}` : `/${lang}${path}`;
}

/**
 * Strip the locale prefix: "/ar/services" -> "/services".
 * Also strips "/en": English pages are served through a rewrite to /en/..., and
 * usePathname() can report that internal path.
 */
export function barePath(pathname: string) {
  for (const l of locales) {
    if (pathname === `/${l}`) return "/";
    if (pathname.startsWith(`/${l}/`)) return pathname.slice(l.length + 1);
  }
  return pathname;
}

/** Fill "{name}" placeholders. */
export function fill(s: string, vars: Record<string, string | number>) {
  return s.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""));
}
