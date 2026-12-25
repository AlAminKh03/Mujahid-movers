import { lang as rootLang } from "next/root-params";
import { notFound } from "next/navigation";
import { hasLocale, localizePath, type Locale } from "./config";
import type { Dict } from "./en";
import { dictionaries } from "./dictionaries";


export async function getLocale(): Promise<Locale> {
  const l = await rootLang();
  // The proxy skips file-like paths, so /sw.js or /wp-login.php arrive here as lang="sw.js" etc.
  // Those must 404, not render the English home page with a 200.
  if (!l || !hasLocale(l)) notFound();
  return l;
}

/** Current locale, its dictionary, and a path localizer, for Server Components. */
export async function getI18n() {
  const lang = await getLocale();
  return { lang, t: dictionaries[lang], href: (path: string) => localizePath(lang, path) };
}

/** The slice of the dictionary that client-side forms need. */
export function formText(lang: Locale, t: Dict) {
  return {
    lang,
    forms: t.forms,
    sizes: t.sizes,
    extras: t.extras,
    areas: t.areas,
    serviceNames: Object.fromEntries(Object.entries(t.services).map(([slug, s]) => [slug, s.short])),
  };
}

/** Canonical + hreflang alternates for a bare path like "/services". */
export function alternatesFor(lang: Locale, path: string) {
  return {
    canonical: localizePath(lang, path),
    languages: { en: localizePath("en", path), ar: localizePath("ar", path), "x-default": localizePath("en", path) },
  };
}
