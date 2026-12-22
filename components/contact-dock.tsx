"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, Phone } from "lucide-react";
import { barePath, localizePath, type Locale } from "@/lib/i18n/config";
import type { Dict } from "@/lib/i18n/en";
import { primaryPhone } from "@/lib/site";
import { telLink, waLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./icons";

/** Sticky bottom bar on phones, floating WhatsApp button on larger screens. */
export function ContactDock({ lang, t, waGeneral }: { lang: Locale; t: Dict["dock"]; waGeneral: string }) {
  // On /quote the form has its own sticky step bar, so the phone dock steps aside.
  const onQuote = barePath(usePathname()) === "/quote";
  return (
    <>
      <div
        className={`${onQuote ? "hidden" : ""} fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden`}
      >
        <div className="grid grid-cols-3 text-[0.8rem] font-semibold">
          <a href={telLink(primaryPhone.e164)} className="flex flex-col items-center gap-1 py-2.5 text-ink">
            <Phone className="size-5" aria-hidden />
            {t.call}
          </a>
          <a href={waLink(waGeneral)} className="flex flex-col items-center gap-1 py-2.5 text-wa">
            <WhatsAppIcon className="size-5" />
            {t.whatsapp}
          </a>
          <Link href={localizePath(lang, "/quote")} className="flex flex-col items-center gap-1 bg-maroon py-2.5 text-white">
            <ClipboardList className="size-5" aria-hidden />
            {t.quote}
          </Link>
        </div>
      </div>

      <a
        href={waLink(waGeneral)}
        aria-label={t.waAria}
        className="group fixed bottom-6 end-6 z-30 hidden items-center gap-3 rounded-full bg-wa py-3 pe-5 ps-3 text-white shadow-[0_10px_30px_-10px_rgb(18_129_63/0.7)] transition-colors hover:bg-wa-dark md:flex"
      >
        <span className="grid size-9 place-items-center rounded-full bg-white/15">
          <WhatsAppIcon className="size-5" />
        </span>
        <span className="text-sm font-semibold">{t.waFloat}</span>
      </a>
    </>
  );
}
