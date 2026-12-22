import Link from "next/link";
import { ArrowRight, Phone, Plus } from "lucide-react";
import { getI18n } from "@/lib/i18n/server";
import { primaryPhone } from "@/lib/site";
import { telLink, waLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./icons";
import { Ltr } from "./ltr";

export function SectionHeading({
  eyebrow,
  title,
  lead,
  className = "",
}: {
  eyebrow?: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`max-w-2xl ${className}`}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 className="mt-3 text-3xl font-bold leading-[1.08] md:text-[2.75rem]">{title}</h2>
      {lead && <p className="mt-4 text-lg leading-relaxed text-ink-2">{lead}</p>}
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="border-b border-line">
      <div className="wrap py-10 md:py-20">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-4 max-w-4xl text-[2.4rem] font-bold leading-[1.02] sm:text-5xl md:text-6xl">{title}</h1>
        {lead && <p className="mt-4 max-w-2xl text-[1.05rem] leading-relaxed text-ink-2 md:mt-5 md:text-xl">{lead}</p>}
        {children && <div className="mt-7 md:mt-8">{children}</div>}
      </div>
    </section>
  );
}

/** Arrow that points "forward" in both reading directions. */
export function Forward({ className = "size-4" }: { className?: string }) {
  return <ArrowRight className={`${className} rtl:-scale-x-100`} aria-hidden />;
}

export async function ContactButtons({ message, quotePath = "/quote" }: { message?: string; quotePath?: string }) {
  const { t, href } = await getI18n();
  return (
    <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
      <Link href={href(quotePath)} className="btn btn-primary col-span-2">
        {t.common.getFreeQuote} <Forward />
      </Link>
      <a href={waLink(message ?? t.wa.quote)} className="btn btn-wa">
        <WhatsAppIcon /> {t.common.whatsapp}
      </a>
      <a href={telLink(primaryPhone.e164)} className="btn btn-ghost">
        <Phone className="size-4" aria-hidden /> {t.common.call}
      </a>
    </div>
  );
}

export async function CtaBand({ title, lead, message }: { title?: string; lead?: string; message?: string }) {
  const { t, href } = await getI18n();
  return (
    <section className="wrap py-12 md:py-24">
      <div className="relative overflow-hidden rounded-[22px] bg-maroon px-5 py-10 text-white md:px-14 md:py-16">
        <div className="tape absolute -end-16 top-8 h-8 w-72 rotate-[28deg] opacity-90 rtl:-rotate-[28deg]" aria-hidden />
        <div className="relative max-w-2xl">
          <h2 className="text-3xl font-bold leading-[1.05] md:text-5xl">{title ?? t.cta.title}</h2>
          <p className="mt-4 text-lg text-white/80">{lead ?? t.cta.lead}</p>
          <div className="mt-8 grid gap-3 sm:flex sm:flex-wrap">
            <Link href={href("/quote")} className="btn btn-light">
              {t.cta.request} <Forward />
            </Link>
            <a href={waLink(message ?? t.wa.quote)} className="btn btn-wa">
              <WhatsAppIcon /> {t.common.whatsapp}
            </a>
            <a href={telLink(primaryPhone.e164)} className="btn border-[1.5px] border-white/50 text-white hover:bg-white/10">
              <Phone className="size-4" aria-hidden /> <Ltr>{primaryPhone.display}</Ltr>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((f) => (
        <details key={f.q} className="group">
          <summary className="flex cursor-pointer items-start justify-between gap-6 py-4 text-start font-display text-[1.05rem] font-semibold md:py-5 md:text-xl">
            {f.q}
            <Plus className="faq-icon mt-1 size-5 shrink-0 text-maroon transition-transform" aria-hidden />
          </summary>
          <p className="max-w-3xl pb-5 leading-relaxed text-ink-2 md:pb-6">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function CheckList({ items, className = "" }: { items: readonly string[]; className?: string }) {
  return (
    <ul className={`grid gap-3 ${className}`}>
      {items.map((i) => (
        <li key={i} className="flex gap-3 leading-snug">
          <span className="mt-[3px] grid size-5 shrink-0 place-items-center rounded-full bg-maroon text-white">
            <svg viewBox="0 0 12 12" className="size-3" aria-hidden>
              <path d="M2.5 6.2 5 8.5l4.5-5" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span>{i}</span>
        </li>
      ))}
    </ul>
  );
}
