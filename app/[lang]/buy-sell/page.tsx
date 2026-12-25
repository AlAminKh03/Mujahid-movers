import type { Metadata } from "next";
import { Camera, Handshake } from "lucide-react";
import { SellForm } from "@/components/forms/sell-form";
import { CabOverTruck, WhatsAppIcon } from "@/components/icons";
import { Photo } from "@/components/photo";
import { categorySlots } from "@/lib/images";
import { CtaBand, Faq, PageHero, SectionHeading } from "@/components/ui";
import { alternatesFor, formText, getI18n } from "@/lib/i18n/server";
import { waLink } from "@/lib/whatsapp";

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getI18n();
  return {
    title: t.buySell.metaTitle,
    description: t.buySell.metaDescription,
    alternates: alternatesFor(lang, "/buy-sell"),
  };
}

const stepIcons = [Camera, Handshake, CabOverTruck];

export default async function BuySellPage() {
  const { lang, t } = await getI18n();
  const b = t.buySell;

  return (
    <>
      <PageHero
        eyebrow={b.eyebrow}
        title={
          <>
            {b.titleA}
            <span className="text-maroon">{b.titleB}</span>
          </>
        }
        lead={b.lead}
      >
        <div className="grid gap-3 sm:flex sm:flex-wrap">
          <a href="#sell" className="btn btn-primary">
            {b.sellBtn}
          </a>
          <a href={waLink(t.wa.buy)} className="btn btn-wa">
            <WhatsAppIcon /> {b.askBtn}
          </a>
        </div>
      </PageHero>

      <section className="wrap py-12 md:py-24">
        <SectionHeading eyebrow={b.catsEyebrow} title={b.catsTitle} />
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:mt-10 lg:grid-cols-4 lg:gap-5">
          {t.categories.map((c, i) => (
            <div key={c.title} className="label-card overflow-hidden">
              <Photo slot={categorySlots[i]} alt={t.images[categorySlots[i]]} eager={i < 2} sizes="(min-width: 1024px) 25vw, 50vw" />
              <div className="p-3 sm:p-5">
                <h3 className="font-bold sm:text-lg">{c.title}</h3>
                <p className="mt-1 text-[0.85rem] leading-relaxed text-ink-2 sm:mt-2 sm:text-[0.95rem]">{c.items}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="sell" className="scroll-mt-28 border-y border-line bg-paper-2/60">
        <div className="wrap grid gap-12 py-12 md:py-24 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
          <div>
            <SectionHeading eyebrow={b.sellEyebrow} title={b.sellTitle} lead={b.sellLead} />
            <ol className="mt-10 grid gap-7">
              {b.steps.map((s, i) => {
                const Icon = stepIcons[i];
                return (
                  <li key={s.title} className="flex gap-5">
                    <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-card text-maroon ring-1 ring-line">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <div>
                      <h3 className="font-bold">
                        <span className="me-2 font-mono text-sm text-ink-3">{i + 1}.</span>
                        {s.title}
                      </h3>
                      <p className="mt-1 leading-relaxed text-ink-2">{s.body}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
            <a href={waLink(t.wa.sell)} className="btn btn-wa mt-10">
              <WhatsAppIcon /> {b.sendPhotos}
            </a>
          </div>
          <div className="label-card p-6 md:p-8">
            <h2 className="font-display text-2xl font-bold">{b.formTitle}</h2>
            <p className="mb-6 mt-1.5 text-ink-2">{b.formLead}</p>
            <SellForm text={formText(lang, t)} />
          </div>
        </div>
      </section>

      <section className="wrap py-12 md:py-24">
        <div className="grid gap-8 overflow-hidden rounded-card bg-kraft-soft lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-0">
          <Photo slot="buysell" alt={t.images.buysell} sizes="(min-width: 1024px) 50vw, 100vw" className="h-full" />
          <div className="px-6 pb-8 sm:px-8 lg:p-12">
            <p className="eyebrow">{b.buyEyebrow}</p>
            <h2 className="mt-3 text-3xl font-bold leading-tight md:text-4xl">{b.buyTitle}</h2>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink-2">{b.buyBody}</p>
            <a href={waLink(t.wa.buy)} className="btn btn-wa mt-7">
              <WhatsAppIcon /> {b.buyBtn}
            </a>
          </div>
        </div>
      </section>

      <section className="wrap grid gap-10 pb-8 lg:grid-cols-[1fr_1.6fr]">
        <SectionHeading eyebrow={b.faqEyebrow} title={b.faqTitle} />
        <Faq items={b.faqs} />
      </section>

      <CtaBand title={b.ctaTitle} lead={b.ctaLead} message={t.wa.sell} />
    </>
  );
}
