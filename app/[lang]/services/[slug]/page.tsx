import type { Metadata, ResolvingMetadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ServiceIcon } from "@/components/icons";
import { Photo } from "@/components/photo";
import { CheckList, ContactButtons, CtaBand, Faq, Forward } from "@/components/ui";
import { fill } from "@/lib/i18n/config";
import { alternatesFor, getI18n } from "@/lib/i18n/server";
import { isServiceSlug, localizedServices, services, site } from "@/lib/site";

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata(
  { params }: PageProps<"/[lang]/services/[slug]">,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { slug } = await params;
  if (!isServiceSlug(slug)) return {};
  const { lang, t } = await getI18n();
  const s = t.services[slug];
  return {
    title: fill(t.servicePage.metaTitle, { title: s.title }),
    description: s.summary,
    alternates: alternatesFor(lang, `/services/${slug}`),
    // Keep the layout's share image: setting openGraph here would otherwise replace it.
    openGraph: { title: `${s.title} | ${t.brand}`, description: s.summary, images: (await parent).openGraph?.images ?? [] },
  };
}

// `slug` is URL data, so it's read inside <Suspense>: the shared App Shell stays instant on
// navigation (a skeleton shows at once, which matters most on slow mobile data), and every slug
// is still fully prerendered via generateStaticParams for first loads.
export default function ServicePage({ params }: PageProps<"/[lang]/services/[slug]">) {
  return (
    <Suspense fallback={<ServiceSkeleton />}>
      <ServiceContent params={params} />
    </Suspense>
  );
}

/** Mirrors the top of the service page on a phone: icon, title, summary, buttons, photo. */
function ServiceSkeleton() {
  return (
    <section className="border-b border-line" aria-busy="true">
      <div className="wrap animate-pulse py-10 md:py-20">
        <div className="h-4 w-40 rounded bg-paper-2" />
        <div className="mt-8 size-14 rounded-2xl bg-paper-2" />
        <div className="mt-6 h-10 w-4/5 rounded-lg bg-paper-2 md:h-14" />
        <div className="mt-3 h-10 w-3/5 rounded-lg bg-paper-2 md:h-14" />
        <div className="mt-6 h-4 w-full max-w-2xl rounded bg-paper-2" />
        <div className="mt-3 h-4 w-2/3 max-w-xl rounded bg-paper-2" />
        <div className="mt-8 h-12 w-full rounded-full bg-paper-2 sm:w-72" />
        <div className="mt-10 aspect-video w-full rounded-card bg-paper-2 md:mt-14" />
      </div>
    </section>
  );
}

async function ServiceContent({ params }: Pick<PageProps<"/[lang]/services/[slug]">, "params">) {
  const { slug } = await params;
  if (!isServiceSlug(slug)) notFound();
  const { t, href } = await getI18n();
  const all = localizedServices(t);
  const service = all.find((s) => s.slug === slug)!;
  const others = all.filter((s) => s.slug !== slug);
  const p = t.servicePage;
  const waMsg = fill(t.wa.service, { title: service.title });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.summary,
    areaServed: { "@type": "Country", name: "Qatar" },
    provider: { "@type": "MovingCompany", name: t.brand, telephone: site.phones[0].e164, url: site.url },
  };

  return (
    <>
      <section className="border-b border-line">
        <div className="wrap py-10 md:py-20">
          <nav aria-label="Breadcrumb" className="text-sm text-ink-3">
            <Link href={href("/services")} className="-my-3 inline-block py-3 hover:text-ink">
              {p.breadcrumb}
            </Link>
            <span className="mx-2">/</span>
            <span className="text-ink-2">{service.short}</span>
          </nav>
          <div className="mt-8 grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-end">
            <div>
              <span className="grid size-14 place-items-center rounded-2xl bg-maroon text-white">
                <ServiceIcon name={service.icon} className="size-7" />
              </span>
              <h1 className="mt-6 text-[2.4rem] font-bold leading-[1.02] sm:text-5xl md:text-6xl">{service.title}</h1>
              <p className="mt-5 max-w-2xl text-[1.05rem] leading-relaxed text-ink-2 md:text-xl">{service.summary}</p>
            </div>
            <div className="lg:justify-self-end">
              <ContactButtons quotePath={`/quote?service=${service.slug}`} message={waMsg} />
            </div>
          </div>
          <Photo
            slot={`service-${service.slug}`}
            alt={t.images[`service-${service.slug}`]}
            eager
            sizes="(min-width: 1200px) 1136px, 100vw"
            className="mt-10 rounded-card md:mt-14"
          />
        </div>
      </section>

      <section className="wrap grid gap-12 py-12 md:py-24 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
        <div>
          <h2 className="text-2xl font-bold md:text-3xl">{p.how}</h2>
          <p className="mt-4 text-lg leading-relaxed text-ink-2">{service.intro}</p>

          <h2 className="mt-14 text-2xl font-bold md:text-3xl">{p.included}</h2>
          <CheckList items={service.includes} className="mt-6 text-[1.05rem] sm:grid-cols-2 sm:gap-x-8 sm:gap-y-4" />

          <h2 className="mt-14 text-2xl font-bold md:text-3xl">{p.questions}</h2>
          <div className="mt-4">
            <Faq items={service.faqs} />
          </div>
        </div>

        <aside className="lg:sticky lg:top-32 lg:self-start">
          <div className="label-card overflow-hidden">
            <div className="tape h-2" aria-hidden />
            <div className="p-6 md:p-7">
              <p className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-ink-3">{p.goodFor}</p>
              <ul className="mt-4 grid gap-2.5">
                {service.goodFor.map((g) => (
                  <li key={g} className="border-b border-dashed border-line pb-2.5 font-medium last:border-0 last:pb-0">
                    {g}
                  </li>
                ))}
              </ul>
              <Link href={href(`/quote?service=${service.slug}`)} className="btn btn-primary mt-7 w-full">
                {p.quoteThis} <Forward />
              </Link>
              <p className="mt-3 text-center text-sm text-ink-3">{p.freeNote}</p>
            </div>
          </div>

          <div className="mt-8">
            <p className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-ink-3">{p.others}</p>
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link href={href(`/services/${o.slug}`)} className="group flex items-center justify-between py-3.5 font-medium hover:text-maroon">
                    {o.title}
                    <span className="text-ink-3 transition-transform group-hover:translate-x-0.5 group-hover:text-maroon rtl:group-hover:-translate-x-0.5">
                      <Forward />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </section>

      <CtaBand message={waMsg} />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
