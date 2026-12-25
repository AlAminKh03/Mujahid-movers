import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { getI18n } from "@/lib/i18n/server";
import { localizedServices, navItems, site } from "@/lib/site";
import { telLink, waLink } from "@/lib/whatsapp";
import { Logo, WhatsAppIcon } from "./icons";
import { Ltr } from "./ltr";
import { usesStockPhotos } from "./photo";
import { Year } from "./year";

export async function Footer() {
  const { t, href } = await getI18n();
  const f = t.footer;
  return (
    <footer className="bg-ink text-paper/75">
      <div className="tape h-2" aria-hidden />
      <div className="wrap grid gap-12 py-14 md:grid-cols-2 md:py-16 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Logo className="text-paper [&_.text-maroon]:text-kraft" />
          <p className="mt-5 max-w-xs text-[0.95rem] leading-relaxed">{f.about}</p>
          <p className="mt-6 font-display text-lg font-semibold text-paper">{t.common.promise.join(" · ")}</p>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-paper">{f.services}</h2>
          <ul className="mt-3 text-[0.95rem] md:mt-5 md:space-y-3">
            {localizedServices(t).map((s) => (
              <li key={s.slug}>
                <Link href={href(`/services/${s.slug}`)} className="inline-block py-2 hover:text-white md:py-0">
                  {s.short}
                </Link>
              </li>
            ))}
            <li>
              <Link href={href("/buy-sell")} className="inline-block py-2 hover:text-white md:py-0">
                {f.buySellLink}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-paper">{f.company}</h2>
          <ul className="mt-3 text-[0.95rem] md:mt-5 md:space-y-3">
            {navItems.slice(1).map((n) => (
              <li key={n.href}>
                <Link href={href(n.href)} className="inline-block py-2 hover:text-white md:py-0">
                  {t.nav[n.key]}
                </Link>
              </li>
            ))}
            <li>
              <Link href={href("/quote")} className="inline-block py-2 hover:text-white md:py-0">
                {t.common.getQuote}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-paper">{f.talk}</h2>
          <ul className="mt-5 space-y-4 text-[0.95rem]">
            {site.phones.map((p) => (
              <li key={p.e164} className="flex gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-kraft" aria-hidden />
                <a href={telLink(p.e164)} className="inline-block py-2 hover:text-white md:py-0">
                  <Ltr>{p.display}</Ltr> <span className="text-paper/45">· {t.common.phoneLabels[p.key]}</span>
                </a>
              </li>
            ))}
            {site.email && (
              <li className="flex gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-kraft" aria-hidden />
                <a href={`mailto:${site.email}`} className="break-all hover:text-white">
                  <Ltr>{site.email}</Ltr>
                </a>
              </li>
            )}
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-kraft" aria-hidden />
              <span>{t.common.allQatar}</span>
            </li>
            <li className="flex gap-3">
              <Clock className="mt-0.5 size-4 shrink-0 text-kraft" aria-hidden />
              <span>{t.common.hours}</span>
            </li>
          </ul>
          <a href={waLink(t.wa.general)} className="btn btn-wa mt-6">
            <WhatsAppIcon /> {t.common.whatsapp}
          </a>
        </div>
      </div>
      <div className="border-t border-paper/10">
        <div className="wrap flex flex-col gap-2 py-6 pb-24 text-sm text-paper/45 md:flex-row md:justify-between md:pb-6">
          <p>
            © <Year /> {t.brand}. {f.rights}
          </p>
          <p>
            {f.location}
            {usesStockPhotos() && (
              <>
                {" · "}
                <Link href={href("/credits")} className="hover:text-paper">
                  {f.photoCredit}
                </Link>
              </>
            )}
          </p>
        </div>
      </div>
    </footer>
  );
}
