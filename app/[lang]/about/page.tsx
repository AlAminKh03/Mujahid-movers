import type { Metadata } from "next";
import { Photo } from "@/components/photo";
import { CheckList, CtaBand, PageHero, SectionHeading } from "@/components/ui";
import { alternatesFor, getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getI18n();
  return {
    title: t.about.metaTitle,
    description: t.about.metaDescription,
    alternates: alternatesFor(lang, "/about"),
  };
}

export default async function AboutPage() {
  const { t } = await getI18n();
  const a = t.about;

  return (
    <>
      <PageHero
        eyebrow={a.eyebrow}
        title={
          <>
            {a.titleA}
            <span className="text-maroon">{a.titleB}</span>
          </>
        }
        lead={a.lead}
      />

      <div className="wrap pt-8 md:pt-12">
        <Photo slot="about" alt={t.images.about} eager sizes="(min-width: 1200px) 1136px, 100vw" className="rounded-card" />
      </div>

      <section className="wrap grid gap-12 py-12 md:py-24 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
        <SectionHeading eyebrow={a.whoEyebrow} title={a.whoTitle} />
        <div className="prose-body text-lg leading-relaxed text-ink-2">
          {a.whoBody.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-paper-2/60">
        <div className="wrap py-12 md:py-24">
          <SectionHeading eyebrow={a.howEyebrow} title={a.howTitle} />
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {a.values.map((v, i) => (
              <div key={v.title} className="label-card p-6 md:p-8">
                <span className="font-mono text-sm text-maroon">0{i + 1}</span>
                <h3 className="mt-3 text-xl font-bold">{v.title}</h3>
                <p className="mt-2.5 leading-relaxed text-ink-2">{v.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap grid gap-12 py-12 md:py-24 lg:grid-cols-2 lg:gap-20">
        <div>
          <SectionHeading eyebrow={a.teamEyebrow} title={a.teamTitle} />
          <CheckList items={a.team} className="mt-8 text-lg" />
        </div>
        <div>
          <SectionHeading eyebrow={a.whereEyebrow} title={a.whereTitle} />
          <p className="mt-6 leading-relaxed text-ink-2">
            {t.areas.join(" · ")}
            {a.whereSuffix}
          </p>
          <p className="mt-6 font-display text-2xl font-bold">{t.common.promise.join(" · ")}</p>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
