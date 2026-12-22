"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Globe, Menu, Phone, X } from "lucide-react";
import { barePath, localizePath, type Locale } from "@/lib/i18n/config";
import type { Dict } from "@/lib/i18n/en";
import { navItems, primaryPhone, site } from "@/lib/site";
import { telLink, waLink } from "@/lib/whatsapp";
import { Logo, WhatsAppIcon } from "./icons";
import { Ltr } from "./ltr";

type Props = {
  lang: Locale;
  t: Pick<Dict, "nav" | "common"> & { waGeneral: string };
};

export function Header({ lang, t }: Props) {
  const pathname = usePathname();
  const bare = barePath(pathname);
  const [open, setOpen] = useState(false);

  // Close the menu on navigation. Adjusting state during render is the
  // recommended pattern over an effect for this.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const href = (p: string) => localizePath(lang, p);
  const isActive = (p: string) => (p === "/" ? bare === "/" : bare.startsWith(p));
  const other: Locale = lang === "ar" ? "en" : "ar";
  // Plain <a> so the page reloads with the right <html lang/dir> and fonts.
  const switchHref = localizePath(other, bare);
  const c = t.common;

  const langSwitch = (className: string) => (
    <a href={switchHref} hrefLang={other} lang={other} aria-label={c.switchLangAria} className={className}>
      <Globe className="size-4" aria-hidden />
      {c.switchLang}
    </a>
  );

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/90 backdrop-blur supports-[backdrop-filter]:bg-paper/80">
        {/* Top strip */}
        <div className="hidden bg-ink text-paper/80 md:block">
          <div className="wrap flex h-9 items-center justify-between text-[0.8rem]">
            <p>
              {c.topStrip} · {c.hours}
            </p>
            <div className="flex items-center gap-5">
              {site.phones.map((p) => (
                <a key={p.e164} href={telLink(p.e164)} className="hover:text-white">
                  <Ltr>{p.display}</Ltr>
                </a>
              ))}
              {langSwitch("inline-flex items-center gap-1.5 font-semibold text-kraft hover:text-white")}
            </div>
          </div>
        </div>

        <div className="wrap flex h-16 items-center justify-between gap-3 md:h-[72px] md:gap-6">
          <Link href={href("/")} aria-label={c.homeAria}>
            <Logo />
          </Link>

          <nav aria-label={c.mainNav} className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={href(item.href)}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className="rounded-full px-3.5 py-2 text-[0.95rem] font-medium text-ink-2 transition-colors hover:text-ink aria-[current=page]:text-maroon"
                  >
                    {t.nav[item.key]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <a href={telLink(primaryPhone.e164)} className="btn btn-ghost !min-h-11 !px-4">
              <Phone className="size-4" aria-hidden />
              <Ltr>{primaryPhone.display}</Ltr>
            </a>
            <Link href={href("/quote")} className="btn btn-primary !min-h-11">
              {c.getQuote}
            </Link>
          </div>

          <div className="-me-2 flex items-center gap-1 lg:hidden">
            {langSwitch("inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-maroon")}
            <button
              type="button"
              className="grid size-11 place-items-center rounded-full"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? c.menuClose : c.menuOpen}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="size-6" /> : <Menu className="size-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Outside <header>: its backdrop-filter would make it the containing block for this fixed panel. */}
      {open && (
        <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-paper lg:hidden">
          <nav aria-label={c.mobileNav} className="wrap py-6">
            <ul className="divide-y divide-line">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={href(item.href)}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className="flex items-center justify-between py-4 font-display text-2xl font-semibold aria-[current=page]:text-maroon"
                  >
                    {t.nav[item.key]}
                  </Link>
                </li>
              ))}
              <li>
                <Link href={href("/quote")} className="flex py-4 font-display text-2xl font-semibold">
                  {c.getQuote}
                </Link>
              </li>
            </ul>
            <div className="mt-8 grid gap-3">
              <a href={waLink(t.waGeneral)} className="btn btn-wa w-full">
                <WhatsAppIcon /> {c.whatsappUs}
              </a>
              {site.phones.map((p) => (
                <a key={p.e164} href={telLink(p.e164)} className="btn btn-ghost w-full">
                  <Phone className="size-4" aria-hidden /> <Ltr>{p.display}</Ltr>
                </a>
              ))}
            </div>
            <p className="mt-6 text-center text-sm text-ink-3">{c.hours}</p>
          </nav>
        </div>
      )}
    </>
  );
}
