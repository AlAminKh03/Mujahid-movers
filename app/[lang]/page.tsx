import Link from "next/link";
import { ArrowUpRight, Phone } from "lucide-react";
import { ServiceIcon, WhatsAppIcon } from "@/components/icons";
import { Ltr } from "@/components/ltr";
import { Photo } from "@/components/photo";
import { categorySlots } from "@/lib/images";
import { CheckList, CtaBand, Faq, Forward, SectionHeading } from "@/components/ui";
import type { Dict } from "@/lib/i18n/en";
import { getI18n } from "@/lib/i18n/server";
import { localizedServices, primaryPhone, sizeKeys } from "@/lib/site";
import { telLink, waLink } from "@/lib/whatsapp";

export default async function HomePage() {
  const { t, href } = await getI18n();
  const h = t.home;
  const services = localizedServices(t);

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden">
        {/* Top-aligned: the right column (photo + quick-quote card hanging below it) is much taller
            than the text, so centring pushed the headline far down on desktop. */}
        <div className="wrap grid items-start gap-10 pb-14 pt-8 md:gap-12 md:pt-16 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:pb-24">
          <div className="lg:pt-10">
            <p className="eyebrow">{h.eyebrow}</p>
            <h1 className="mt-5 text-[2.85rem] font-extrabold leading-[0.98] sm:text-6xl lg:text-[4.6rem]">
              {h.titleA}
              <br />
              <span className="text-maroon">{h.titleB}</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-2 md:text-xl">{h.lead}</p>
            <div className="mt-8 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
              <a href={waLink(t.wa.quote)} className="btn btn-wa col-span-2 !min-h-[52px] text-base">
                <WhatsAppIcon /> {h.waPrice}
              </a>
              <a href={telLink(primaryPhone.e164)} className="btn btn-ghost">
                <Phone className="size-4" aria-hidden /> <span className="sm:hidden">{t.common.callNow}</span>
                <Ltr className="hidden sm:inline">{primaryPhone.display}</Ltr>
              </a>
              <Link href={href("/quote")} className="btn btn-ghost sm:hidden">
                {t.common.freeQuote}
              </Link>
            </div>
            <p className="mt-5 text-[0.95rem] text-ink-2">
              {h.sellLine}{" "}
              <Link href={href("/buy-sell")} className="font-semibold text-maroon underline underline-offset-4">
                {h.sellLink}
              </Link>
            </p>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[0.95rem] font-medium text-ink-2 md:mt-9 md:gap-x-6">
              {t.common.promise.map((p) => (
                <li key={p} className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-maroon" aria-hidden />
                  {p}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative">
            <Photo slot="hero" alt={t.images.hero} eager sizes="(min-width: 1024px) 45vw, 100vw" className="rounded-card" />
            <div className="relative -mt-16 px-3 sm:-mt-24 sm:px-6">
              <HeroLabel t={t} action={href("/quote")} />
            </div>
          </div>
        </div>

        <TapeBand words={h.tape} />
      </section>

      {/* ---------- The two halves of the business ---------- */}
      <section className="wrap pt-14 md:pt-24">
        <SectionHeading eyebrow={h.doors.eyebrow} title={h.doors.title} />
        <div className="mt-8 grid gap-5 md:mt-12 lg:grid-cols-2">
          <article className="label-card flex flex-col overflow-hidden">
            <Photo slot="move" alt={t.images.move} sizes="(min-width: 1024px) 50vw, 100vw" />
            <div className="flex flex-1 flex-col p-6 sm:p-8">
              <p className="eyebrow">{h.doors.move.kicker}</p>
              <h3 className="mt-3 text-2xl font-bold md:text-3xl">{h.doors.move.title}</h3>
              <p className="mt-3 leading-relaxed text-ink-2">{h.doors.move.body}</p>
              <div className="mt-auto grid gap-3 pt-6 sm:flex sm:flex-wrap">
                <Link href={href("/quote")} className="btn btn-primary">
                  {h.doors.move.cta} <Forward />
                </Link>
                <Link href={href("/services")} className="btn btn-ghost">
                  {h.services.all}
                </Link>
              </div>
            </div>
          </article>
          <article className="flex flex-col overflow-hidden rounded-card bg-kraft-soft">
            <Photo slot="buysell" alt={t.images.buysell} sizes="(min-width: 1024px) 50vw, 100vw" />
            <div className="flex flex-1 flex-col p-6 sm:p-8">
              <p className="eyebrow">{h.doors.buysell.kicker}</p>
              <h3 className="mt-3 text-2xl font-bold md:text-3xl">{h.doors.buysell.title}</h3>
              <p className="mt-3 leading-relaxed text-ink-2">{h.doors.buysell.body}</p>
              <div className="mt-auto grid gap-3 pt-6 sm:flex sm:flex-wrap">
                <a href={waLink(t.wa.sell)} className="btn btn-wa">
                  <WhatsAppIcon /> {h.doors.buysell.sell}
                </a>
                <a href={waLink(t.wa.buy)} className="btn btn-ghost">
                  {h.doors.buysell.buy}
                </a>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* ---------- Services ---------- */}
      <section className="wrap py-14 md:py-28">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading eyebrow={h.services.eyebrow} title={h.services.title} lead={h.services.lead} />
          <Link href={href("/services")} className="group inline-flex items-center gap-2 font-semibold text-maroon">
            {h.services.all}
            <span className="transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5">
              <Forward />
            </span>
          </Link>
        </div>

        <div className="mt-8 grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2 md:mt-12 lg:grid-cols-3">
          {services.map((s, i) => (
            <Link
              key={s.slug}
              href={href(`/services/${s.slug}`)}
              className="group flex gap-4 bg-card p-5 transition-colors hover:bg-white sm:flex-col sm:gap-0 sm:p-7 md:p-8"
            >
              <div className="flex shrink-0 items-start justify-between">
                <span className="grid size-11 place-items-center rounded-xl bg-maroon-soft text-maroon sm:size-12">
                  <ServiceIcon name={s.icon} className="size-6" />
                </span>
                <span className="hidden font-mono text-xs text-ink-3 sm:inline">0{i + 1}</span>
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <h3 className="flex items-center justify-between gap-2 text-lg font-bold sm:mt-6 sm:text-xl">
                  {s.title}
                  <ArrowUpRight className="size-4 shrink-0 text-maroon sm:hidden rtl:-scale-x-100" aria-hidden />
                </h3>
                <p className="mt-1 flex-1 text-[0.95rem] leading-relaxed text-ink-2 sm:mt-2.5 sm:text-base">{s.summary}</p>
                <span className="mt-6 hidden items-center gap-1.5 text-sm font-semibold text-maroon sm:inline-flex">
                  {t.common.details}
                  <ArrowUpRight
                    className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                    aria-hidden
                  />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section className="border-y border-line bg-paper-2/60">
        <div className="wrap py-14 md:py-28">
          <SectionHeading eyebrow={h.how.eyebrow} title={h.how.title} />
          <ol className="mt-8 grid gap-7 md:mt-12 md:grid-cols-2 md:gap-8 lg:grid-cols-4 lg:gap-6">
            {h.how.steps.map((s, i) => (
              <li key={s.title} className="relative grid grid-cols-[44px_1fr] gap-x-4 md:block">
                {i < h.how.steps.length - 1 && (
                  <span className="absolute -bottom-7 start-[21px] top-12 border-s-[1.5px] border-dashed border-ink/25 md:hidden" aria-hidden />
                )}
                <div className="flex items-center gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full border-[1.5px] border-ink bg-paper font-display text-lg font-bold">
                    {i + 1}
                  </span>
                  {i < h.how.steps.length - 1 && <span className="dash hidden flex-1 lg:block" aria-hidden />}
                </div>
                <div className="pt-2 md:pt-0">
                  <h3 className="text-lg font-bold md:mt-5">{s.title}</h3>
                  <p className="mt-1.5 leading-relaxed text-ink-2 md:mt-2">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- Promise ---------- */}
      <section className="bg-ink text-paper">
        <div className="wrap grid gap-10 py-14 md:gap-14 md:py-28 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <p className="eyebrow !text-kraft">{h.why.eyebrow}</p>
            <h2 className="mt-3 text-3xl font-bold leading-[1.08] md:text-[2.75rem]">{h.why.title}</h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-paper/70">{h.why.lead}</p>
            <Link href={href("/about")} className="btn mt-8 border-[1.5px] border-paper/40 text-paper hover:bg-paper hover:text-ink">
              {h.why.aboutBtn} <Forward />
            </Link>
          </div>
          <dl className="grid gap-px overflow-hidden rounded-card bg-paper/10 sm:grid-cols-2">
            {h.why.items.map((p) => (
              <div key={p.word} className="bg-ink p-6 sm:p-7">
                <dt className="font-display text-3xl font-bold text-kraft">{p.word}</dt>
                <dd className="mt-3 leading-relaxed text-paper/70">{p.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ---------- Used furniture & appliances ---------- */}
      <section className="py-14 md:py-28">
        <div className="wrap flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading eyebrow={h.used.eyebrow} title={h.used.title} lead={h.used.lead} />
          <Link href={href("/buy-sell")} className="group inline-flex items-center gap-2 font-semibold text-maroon">
            {h.used.all}
            <span className="transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5">
              <Forward />
            </span>
          </Link>
        </div>

        {/* Swipeable row on phones, grid on large screens */}
        <ul className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-2 [scrollbar-width:none] md:mt-12 md:scroll-px-8 md:px-8 lg:mx-auto lg:grid lg:max-w-[1200px] lg:grid-cols-4 lg:gap-5 lg:overflow-visible">
          {t.categories.map((c, i) => (
            <li key={c.title} className="w-[72%] shrink-0 snap-start sm:w-[44%] lg:w-auto">
              <div className="label-card h-full overflow-hidden">
                <Photo slot={categorySlots[i]} alt={t.images[categorySlots[i]]} sizes="(min-width: 1024px) 25vw, 72vw" />
                <div className="p-4">
                  <h3 className="font-bold">{c.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-2">{c.items}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className="wrap mt-8 grid gap-3 sm:flex sm:flex-wrap">
          <a href={waLink(t.wa.sell)} className="btn btn-wa">
            <WhatsAppIcon /> {h.used.sell}
          </a>
          <a href={waLink(t.wa.buy)} className="btn btn-primary">
            {h.used.ask}
          </a>
        </div>
      </section>

      {/* ---------- Areas ---------- */}
      <section className="border-t border-line">
        <div className="wrap grid gap-10 py-14 md:py-24 lg:grid-cols-[1fr_1.6fr]">
          <SectionHeading eyebrow={h.areas.eyebrow} title={h.areas.title} lead={h.areas.lead} />
          <ul className="flex flex-wrap content-start gap-2">
            {t.areas.map((a) => (
              <li key={a} className="rounded-full border border-line bg-card px-3.5 py-1.5 text-sm sm:px-4 sm:py-2 sm:text-[0.95rem]">
                {a}
              </li>
            ))}
            <li className="rounded-full border border-dashed border-maroon/40 px-3.5 py-1.5 text-sm text-maroon sm:px-4 sm:py-2 sm:text-[0.95rem]">
              {h.areas.more}
            </li>
          </ul>
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section className="wrap grid gap-10 py-14 md:py-24 lg:grid-cols-[1fr_1.6fr]">
        <SectionHeading eyebrow={h.faq.eyebrow} title={h.faq.title} />
        <Faq items={h.faq.items} />
      </section>

      <CtaBand />
    </>
  );
}

/** Shipping-label styled quick-quote card. Submits to the quote page with the fields pre-filled. */
function HeroLabel({ t, action }: { t: Dict; action: string }) {
  const c = t.home.card;
  return (
    <div className="relative">
      <div className="tape absolute -top-3 left-1/2 z-10 h-7 w-36 -translate-x-1/2 -rotate-2 opacity-95 shadow-sm" aria-hidden />
      <form
        action={action}
        method="get"
        className="label-card relative p-5 shadow-[0_30px_60px_-30px_rgb(23_19_15/0.35)] sm:p-6 md:p-8 lg:rotate-[0.6deg] rtl:lg:-rotate-[0.6deg]"
      >
        <div className="flex items-start justify-between gap-4 border-b-2 border-ink pb-4">
          <div>
            <p className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-ink-3">{c.kicker}</p>
            <p className="mt-1 font-display text-2xl font-bold">{c.title}</p>
          </div>
          <span className="grid size-14 shrink-0 -rotate-12 place-items-center rounded-full border-2 border-maroon text-center font-mono text-[0.6rem] font-bold uppercase leading-tight text-maroon">
            {c.stamp.map((w, i) => (
              <span key={i} className="block">
                {w}
              </span>
            ))}
          </span>
        </div>

        <div className="mt-5 grid gap-4">
          <label className="block">
            <span className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-ink-3">{c.from}</span>
            <input name="from" className="field mt-1.5" placeholder={c.fromPh} list="hero-areas" />
          </label>
          <label className="block">
            <span className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-ink-3">{c.to}</span>
            <input name="to" className="field mt-1.5" placeholder={c.toPh} list="hero-areas" />
          </label>
          <label className="block">
            <span className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-ink-3">{c.contents}</span>
            <select name="size" className="field mt-1.5" defaultValue="">
              <option value="">{c.sizePh}</option>
              {sizeKeys.map((k) => (
                <option key={k} value={k}>
                  {t.sizes[k]}
                </option>
              ))}
            </select>
          </label>
          <datalist id="hero-areas">
            {t.areas.map((a) => (
              <option key={a} value={a} />
            ))}
          </datalist>
        </div>

        <button type="submit" className="btn btn-primary mt-6 w-full">
          {c.submit} <Forward />
        </button>

        <div className="dash mt-6 pt-4">
          <CheckList className="text-sm text-ink-2" items={c.checks} />
        </div>
      </form>
    </div>
  );
}

function TapeBand({ words }: { words: string[] }) {
  return (
    <div className="tape -mx-4 -rotate-1 overflow-hidden py-3 shadow-[inset_0_1px_0_rgb(255_255_255/0.25)] rtl:rotate-1" aria-hidden>
      <div className="flex w-max gap-8 whitespace-nowrap px-4 font-display text-lg font-bold uppercase tracking-[0.08em] text-ink/85">
        {[...words, ...words].map((w, i) => (
          <span key={i} className="flex items-center gap-8">
            {w}
            <span className="text-maroon">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
