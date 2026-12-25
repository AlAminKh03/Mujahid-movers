import type { Metadata } from "next";
import Link from "next/link";
import { ServiceIcon } from "@/components/icons";
import { Photo } from "@/components/photo";
import { CtaBand, Forward, PageHero } from "@/components/ui";
import { alternatesFor, getI18n } from "@/lib/i18n/server";
import { localizedServices } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getI18n();
  return {
    title: t.servicesPage.metaTitle,
    description: t.servicesPage.metaDescription,
    alternates: alternatesFor(lang, "/services"),
  };
}

export default async function ServicesPage() {
  const { t, href } = await getI18n();
  const p = t.servicesPage;

  return (
    <>
      <PageHero eyebrow={p.eyebrow} title={p.title} lead={p.lead} />

      <section className="wrap py-12 md:py-24">
        <div className="grid gap-5">
          {localizedServices(t).map((s, i) => (
            <article
              key={s.slug}
              className="label-card grid gap-5 p-4 transition-colors hover:border-ink/25 sm:p-5 md:grid-cols-[260px_1fr_auto] md:items-center md:gap-8"
            >
              <Photo
                slot={`service-${s.slug}`}
                alt={t.images[`service-${s.slug}`]}
                eager={i === 0}
                sizes="(min-width: 768px) 260px, 100vw"
                className="rounded-[10px]"
                aspect="16/10"
              />
              <div className="px-1 md:px-0">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-xl bg-maroon-soft text-maroon">
                    <ServiceIcon name={s.icon} className="size-5" />
                  </span>
                  <span className="font-mono text-sm text-ink-3">0{i + 1}</span>
                </div>
                <h2 className="mt-3 text-2xl font-bold md:text-[1.6rem]">
                  <Link href={href(`/services/${s.slug}`)} className="hover:text-maroon">
                    {s.title}
                  </Link>
                </h2>
                <p className="mt-2 max-w-2xl leading-relaxed text-ink-2">{s.summary}</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {s.goodFor.map((g) => (
                    <li key={g} className="rounded-full bg-paper-2 px-3 py-1 text-sm text-ink-2">
                      {g}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="grid grid-cols-2 gap-3 px-1 pb-1 md:flex md:flex-col md:px-0 md:pb-0">
                <Link href={href(`/services/${s.slug}`)} className="btn btn-ghost">
                  {t.common.details}
                </Link>
                <Link href={href(`/quote?service=${s.slug}`)} className="btn btn-primary">
                  {p.quote} <Forward />
                </Link>
              </div>
            </article>
          ))}

          <article className="grid gap-6 rounded-card bg-ink p-6 text-paper md:grid-cols-[auto_1fr_auto] md:items-center md:gap-10 md:p-8">
            <div className="flex items-center gap-5">
              <span className="font-mono text-sm text-paper/50">07</span>
              <span className="grid size-14 place-items-center rounded-2xl bg-paper/10 text-kraft">
                <ServiceIcon name="repeat" className="size-7" />
              </span>
            </div>
            <div>
              <h2 className="text-2xl font-bold md:text-[1.7rem]">{p.buySellTitle}</h2>
              <p className="mt-2 max-w-2xl leading-relaxed text-paper/70">{p.buySellBody}</p>
            </div>
            <Link href={href("/buy-sell")} className="btn btn-light">
              {p.buySellBtn} <Forward />
            </Link>
          </article>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
