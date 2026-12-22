import type { Metadata } from "next";
import { Suspense } from "react";
import { Clock, Phone } from "lucide-react";
import { QuoteForm, QuoteFormFromParams } from "@/components/forms/quote-form";
import { WhatsAppIcon } from "@/components/icons";
import { Ltr } from "@/components/ltr";
import { CheckList } from "@/components/ui";
import type { Dict } from "@/lib/i18n/en";
import { alternatesFor, formText, getI18n } from "@/lib/i18n/server";
import { site } from "@/lib/site";
import { telLink, waLink } from "@/lib/whatsapp";

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getI18n();
  return {
    title: t.quotePage.metaTitle,
    description: t.quotePage.metaDescription,
    alternates: alternatesFor(lang, "/quote"),
  };
}

export default async function QuotePage() {
  const { lang, t } = await getI18n();
  const q = t.quotePage;
  const text = formText(lang, t);

  return (
    <section className="wrap grid gap-6 py-6 md:gap-10 md:py-16 lg:grid-cols-[1fr_2fr] lg:gap-14">
      <div className="lg:sticky lg:top-32 lg:self-start">
        <p className="eyebrow">{q.eyebrow}</p>
        <h1 className="mt-3 text-[2.1rem] font-bold leading-[1.02] md:mt-4 md:text-5xl">{q.title}</h1>
        <p className="mt-5 hidden text-lg leading-relaxed text-ink-2 lg:block">{q.lead}</p>
        <CheckList className="mt-8 hidden lg:grid" items={q.checks} />
        <TalkBox t={t} className="mt-10 hidden lg:block" />
      </div>

      <div>
        <div className="label-card p-6 md:p-10">
          {/* The fallback is the same form without URL prefills, so the static HTML works without JS. */}
          <Suspense fallback={<QuoteForm text={text} />}>
            <QuoteFormFromParams text={text} />
          </Suspense>
        </div>
        <TalkBox t={t} className="mt-8 lg:hidden" />
      </div>
    </section>
  );
}

function TalkBox({ t, className = "" }: { t: Dict; className?: string }) {
  return (
    <div className={`rounded-card border border-dashed border-line p-6 ${className}`}>
      <p className="font-display text-lg font-semibold">{t.quotePage.talkTitle}</p>
      <p className="mt-1 text-sm text-ink-2">{t.quotePage.talkBody}</p>
      <div className="mt-5 grid gap-2.5">
        <a href={waLink(t.wa.quote)} className="btn btn-wa w-full">
          <WhatsAppIcon /> {t.common.whatsapp}
        </a>
        {site.phones.map((p) => (
          <a key={p.e164} href={telLink(p.e164)} className="btn btn-ghost w-full">
            <Phone className="size-4" aria-hidden /> <Ltr>{p.display}</Ltr>
          </a>
        ))}
      </div>
      <p className="mt-4 flex items-center justify-center gap-2 text-sm text-ink-3">
        <Clock className="size-4" aria-hidden /> {t.common.hours}
      </p>
    </div>
  );
}
