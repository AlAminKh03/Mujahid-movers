import type { Metadata } from "next";
import { Photo } from "@/components/photo";
import { PageHero } from "@/components/ui";
import { alternatesFor, getI18n } from "@/lib/i18n/server";
import type { ImageSlot } from "@/lib/images";
import manifestJson from "@/lib/images.manifest.json";

type Credit = { source: string; title: string; author: string; license: string; licenseUrl?: string; url: string };
type Entry = { source: "ai" | "stock"; credit?: Credit | null };

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getI18n();
  return { title: t.credits.metaTitle, alternates: alternatesFor(lang, "/credits"), robots: { index: false } };
}

export default async function CreditsPage() {
  const { t } = await getI18n();
  const c = t.credits;
  const rows = (Object.entries(manifestJson) as [ImageSlot, Entry][]).filter(([, e]) => e.source === "stock" && e.credit);

  return (
    <>
      <PageHero eyebrow={c.title} title={c.title} lead={c.lead} />
      <section className="wrap py-12 md:py-20">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map(([slot, e], i) => {
            const cr = e.credit as Credit;
            return (
              <li key={slot} className="label-card flex gap-4 p-3">
                <Photo slot={slot} alt={t.images[slot]} eager={i < 3} sizes="96px" aspect="1/1" className="w-24 shrink-0 rounded-[10px]" />
                <div className="min-w-0 text-sm leading-relaxed">
                  <p className="font-semibold">{t.images[slot]}</p>
                  <p className="text-ink-2">
                    <bdi dir="ltr">{cr.title}</bdi>
                  </p>
                  <p className="text-ink-2">
                    {c.by} <bdi dir="ltr">{cr.author}</bdi>
                  </p>
                  <p className="text-ink-3">
                    {c.license}:{" "}
                    {cr.licenseUrl ? (
                      <a href={cr.licenseUrl} target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-maroon">
                        <bdi dir="ltr">{cr.license}</bdi>
                      </a>
                    ) : (
                      <bdi dir="ltr">{cr.license}</bdi>
                    )}
                    {" · "}
                    <a href={cr.url} target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-maroon">
                      {cr.source}
                    </a>
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
