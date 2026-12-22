import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/forms/contact-form";
import { WhatsAppIcon } from "@/components/icons";
import { Ltr } from "@/components/ltr";
import { Forward, PageHero } from "@/components/ui";
import { fill } from "@/lib/i18n/config";
import { alternatesFor, formText, getI18n } from "@/lib/i18n/server";
import { site } from "@/lib/site";
import { telLink, waLink } from "@/lib/whatsapp";

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getI18n();
  return {
    title: t.contactPage.metaTitle,
    description: fill(t.contactPage.metaDescription, { phone: site.phones[0].display }),
    alternates: alternatesFor(lang, "/contact"),
  };
}

export default async function ContactPage() {
  const { lang, t, href } = await getI18n();
  const c = t.contactPage;

  return (
    <>
      <PageHero eyebrow={c.eyebrow} title={c.title} lead={c.lead} />

      <section className="wrap grid gap-10 py-12 md:py-20 lg:grid-cols-[1fr_1.3fr] lg:gap-14">
        <div className="grid content-start gap-4">
          <a
            href={waLink(t.wa.general)}
            className="group flex items-center gap-5 rounded-card bg-wa p-6 text-white transition-colors hover:bg-wa-dark"
          >
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white/15">
              <WhatsAppIcon className="size-6" />
            </span>
            <span>
              <span className="block text-sm text-white/80">{t.common.whatsapp}</span>
              <Ltr className="font-display text-2xl font-bold">{site.phones[0].display}</Ltr>
            </span>
            <span className="ms-auto transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
              <Forward className="size-5" />
            </span>
          </a>

          {site.phones.map((p) => (
            <a key={p.e164} href={telLink(p.e164)} className="label-card group flex items-center gap-5 p-6 hover:border-ink/25">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-maroon-soft text-maroon">
                <Phone className="size-5" aria-hidden />
              </span>
              <span>
                <span className="block text-sm text-ink-3">{t.common.phoneLabels[p.key]}</span>
                <Ltr className="font-display text-2xl font-bold">{p.display}</Ltr>
              </span>
            </a>
          ))}

          <dl className="label-card grid gap-5 p-6">
            {site.email && (
              <div className="flex gap-4">
                <Mail className="mt-0.5 size-5 shrink-0 text-maroon" aria-hidden />
                <div>
                  <dt className="text-sm text-ink-3">{c.email}</dt>
                  <dd className="font-medium">
                    <a href={`mailto:${site.email}`} className="break-all hover:text-maroon">
                      <Ltr>{site.email}</Ltr>
                    </a>
                  </dd>
                </div>
              </div>
            )}
            <div className="flex gap-4">
              <Clock className="mt-0.5 size-5 shrink-0 text-maroon" aria-hidden />
              <div>
                <dt className="text-sm text-ink-3">{c.hours}</dt>
                <dd className="font-medium">{t.common.hours}</dd>
              </div>
            </div>
            <div className="flex gap-4">
              <MapPin className="mt-0.5 size-5 shrink-0 text-maroon" aria-hidden />
              <div>
                <dt className="text-sm text-ink-3">{c.area}</dt>
                <dd className="font-medium">{c.areaValue}</dd>
              </div>
            </div>
          </dl>
        </div>

        <div className="label-card p-6 md:p-10">
          <h2 className="font-display text-2xl font-bold">{c.formTitle}</h2>
          <p className="mb-7 mt-1.5 text-ink-2">
            {c.formLeadA}{" "}
            <Link href={href("/quote")} className="font-medium text-maroon underline underline-offset-4">
              {c.formLink}
            </Link>{" "}
            {c.formLeadB}
          </p>
          <ContactForm text={formText(lang, t)} />
        </div>
      </section>
    </>
  );
}
