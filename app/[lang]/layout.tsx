import type { Metadata, Viewport } from "next";
import { Almarai, Bricolage_Grotesque, Geist } from "next/font/google";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ContactDock } from "@/components/contact-dock";
import { dirOf, locales } from "@/lib/i18n/config";
import { alternatesFor, getI18n } from "@/lib/i18n/server";
import { localizedServices, site } from "@/lib/site";
import "../globals.css";

const display = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const body = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

// Arabic pages only. Not preloaded, so English pages never download it.
const arabic = Almarai({
  variable: "--font-arabic",
  subsets: ["arabic"],
  weight: ["400", "700", "800"],
  preload: false,
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getI18n();
  return {
    metadataBase: new URL(site.url),
    title: { default: t.meta.title, template: t.meta.titleTemplate },
    description: t.meta.description,
    keywords: t.meta.keywords,
    openGraph: {
      type: "website",
      siteName: t.brand,
      locale: t.meta.ogLocale,
      alternateLocale: lang === "ar" ? "en_QA" : "ar_QA",
      title: t.meta.title,
      description: t.meta.description,
    },
    alternates: alternatesFor(lang, "/"),
  };
}

export const viewport: Viewport = {
  themeColor: "#f6f2ea",
  viewportFit: "cover",
};

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const { lang, t, href } = await getI18n();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "MovingCompany",
    name: t.brand,
    alternateName: lang === "ar" ? site.name : undefined,
    description: t.meta.description,
    url: new URL(href("/"), site.url).toString(),
    inLanguage: lang,
    telephone: site.phones.map((p) => p.e164),
    ...(site.email ? { email: site.email } : {}),
    address: { "@type": "PostalAddress", addressLocality: lang === "ar" ? "الدوحة" : "Doha", addressCountry: "QA" },
    areaServed: [{ "@type": "Country", name: lang === "ar" ? "قطر" : "Qatar" }, ...t.areas.map((a) => ({ "@type": "Place", name: a }))],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: t.nav.services,
      itemListElement: localizedServices(t).map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.title, description: s.summary },
      })),
    },
  };

  return (
    <html
      lang={lang}
      dir={dirOf(lang)}
      data-scroll-behavior="smooth"
      className={`${display.variable} ${body.variable} ${arabic.variable} antialiased`}>
      {/* Extensions such as ColorZilla add attributes to <body> before React loads. */}
      <body className="flex min-h-dvh flex-col" suppressHydrationWarning>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
        >
          {t.common.skip}
        </a>
        <Header lang={lang} t={{ nav: t.nav, common: t.common, waGeneral: t.wa.general }} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <ContactDock lang={lang} t={t.dock} waGeneral={t.wa.general} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      </body>
    </html>
  );
}
