"use server";

import { headers } from "next/headers";
import { z } from "zod";
import type { FormState } from "@/lib/form-state";
import { looksLikeBot, makeRef, rateLimited } from "@/lib/guard";
import { dirOf, fill, hasLocale, type Locale } from "@/lib/i18n/config";
import { dictionaries } from "@/lib/i18n/dictionaries";
import en, { type Dict } from "@/lib/i18n/en";
import { businessEmail, businessInbox, customerEmail, mailConfigured, rowsToText, sendMail, type Row } from "@/lib/mail";
import { extraKeys, isServiceSlug, services, sizeKeys } from "@/lib/site";

// ---------- Helpers ----------

function localeOf(formData: FormData): Locale {
  const l = String(formData.get("lang") ?? "");
  return hasLocale(l) ? l : "en";
}

const listSep = (l: Locale) => (l === "ar" ? "، " : ", ");

/** Shared field rules, with messages in the visitor's language. */
function fields(v: Dict["validation"]) {
  return {
    name: z.string(v.name).trim().min(2, v.name).max(80, v.tooLong),
    phone: z
      .string(v.phone)
      .trim()
      // Arabic phone keyboards often type Eastern Arabic (٠-٩) or Persian (۰-۹) digits.
      .transform((s) =>
        s
          .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
          .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
          .replace(/[\s\-()]/g, ""),
      )
      .refine((s) => /^\+?\d{8,15}$/.test(s), v.phone),
    email: z.union([z.literal(""), z.email(v.email).max(120, v.tooLong)], v.email).optional().default(""),
    date: z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/, v.date)], v.date).optional().default(""),
    opt: (max = 200) => z.string().trim().max(max, v.tooLong).optional().default(""),
  };
}

/** Qatar numbers are 8 digits; add the country code so links work. */
function toIntl(p: string) {
  if (p.startsWith("+")) return p;
  if (p.startsWith("00")) return `+${p.slice(2)}`;
  if (p.length === 8) return `+974${p}`;
  return `+${p}`;
}

function waHrefFor(p: string, text: string) {
  return `https://wa.me/${toIntl(p).replace("+", "")}?text=${encodeURIComponent(text)}`;
}

function formatDate(iso: string, lang: Locale) {
  // Latin digits in both languages.
  return new Date(`${iso}T12:00:00`).toLocaleDateString(lang === "ar" ? "ar-QA-u-nu-latn" : "en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formValues(formData: FormData) {
  const out: Record<string, string | string[]> = {};
  for (const [k, v] of formData.entries()) {
    if (k.startsWith("$") || k.startsWith("_") || k === "company_website" || k === "lang" || typeof v !== "string") continue;
    const prev = out[k];
    out[k] = prev === undefined ? v : Array.isArray(prev) ? [...prev, v] : [prev, v];
  }
  return out;
}

async function clientKey() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

type Delivery = {
  lang: Locale;
  subject: string;
  title: string;
  ref: string;
  /** English rows for the owner. */
  rows: Row[];
  /** Rows in the customer's language for their copy. */
  customerRows: Row[];
  customer: { name: string; phone: string; email?: string };
  customerIntro: string;
  waText: string;
};

/** Sends the business email (and the customer copy), and never throws. */
async function deliver(d: Delivery): Promise<FormState> {
  const base: FormState = { status: "success", ref: d.ref, waText: d.waText };
  const ownerRows: Row[] = [...d.rows, ["Language", d.lang === "ar" ? "Arabic (reply in Arabic)" : "English"]];

  if (!mailConfigured()) {
    console.warn(`[mail] SMTP not configured, not emailed: ${d.subject}\n${rowsToText(ownerRows)}`);
    return { ...base, emailed: false };
  }

  try {
    await sendMail({
      to: businessInbox(),
      subject: d.subject,
      replyTo: d.customer.email || undefined,
      html: businessEmail({
        title: d.title,
        ref: d.ref,
        rows: ownerRows,
        waHref: waHrefFor(d.customer.phone, `Hello ${d.customer.name}, this is Mujahid Moving about your request ${d.ref}.`),
        telHref: `tel:${toIntl(d.customer.phone)}`,
      }),
      text: `${d.title}\nRef: ${d.ref}\n\n${rowsToText(ownerRows)}`,
    });
  } catch (err) {
    console.error(`[mail] Failed to send ${d.ref}`, err);
    return { ...base, emailed: false };
  }

  if (d.customer.email) {
    const t = dictionaries[d.lang];
    try {
      await sendMail({
        to: d.customer.email,
        subject: fill(t.email.subject, { ref: d.ref }),
        html: customerEmail({ t, dir: dirOf(d.lang), name: d.customer.name, ref: d.ref, rows: d.customerRows, intro: d.customerIntro }),
        text: `${fill(t.email.hi, { name: d.customer.name })}\n\n${d.customerIntro}\n\n${t.email.reference} ${d.ref}\n\n${rowsToText(d.customerRows)}`,
      });
    } catch (err) {
      // The business already has the lead, so this isn't a user-facing error.
      console.error(`[mail] Customer copy failed for ${d.ref}`, err);
    }
  }

  return { ...base, emailed: true };
}

async function guard(formData: FormData, prefix: string, v: Dict["validation"]): Promise<FormState | null> {
  if (looksLikeBot(formData)) {
    // Pretend it worked so bots don't retry.
    return { status: "success", ref: makeRef(prefix), emailed: true, waText: "" };
  }
  if (rateLimited(await clientKey())) {
    return { status: "error", message: v.rateLimit, values: formValues(formData) };
  }
  return null;
}

function invalid(error: z.ZodError, formData: FormData, v: Dict["validation"]): FormState {
  return {
    status: "error",
    message: v.check,
    errors: z.flattenError(error).fieldErrors as FormState["errors"],
    values: formValues(formData),
  };
}

// ---------- Quote ----------

const serviceValues = [...services.map((s) => s.slug), "buy-sell", "other"] as const;

function serviceTitle(t: Dict, value: string) {
  if (isServiceSlug(value)) return t.services[value].title;
  return value === "buy-sell" ? t.forms.buySellChoice : t.forms.otherChoice;
}

export async function submitQuote(_prev: FormState, formData: FormData): Promise<FormState> {
  const lang = localeOf(formData);
  const t = dictionaries[lang];
  const v = t.validation;
  const blocked = await guard(formData, "MM", v);
  if (blocked) return blocked;

  const f = fields(v);
  const schema = z.object({
    name: f.name,
    phone: f.phone,
    email: f.email,
    service: z.enum(serviceValues, v.service),
    size: z.union([z.literal(""), z.enum(sizeKeys)], v.invalid).optional().default(""),
    from: z.string(v.from).trim().min(2, v.from).max(120, v.tooLong),
    to: f.opt(120),
    date: f.date,
    access: f.opt(200),
    extras: z.array(z.enum(extraKeys, v.invalid)).max(10),
    notes: f.opt(1500),
    contact: z.enum(["whatsapp", "call", "email"], v.invalid).default("whatsapp"),
  });

  const parsed = schema.safeParse({ ...Object.fromEntries(formData), extras: formData.getAll("extras") });
  if (!parsed.success) return invalid(parsed.error, formData, v);
  const q = parsed.data;
  const ref = makeRef("MM");

  // The same details in English (owner) and in the customer's language.
  const rowsIn = (d: Dict, l: Locale): Row[] => {
    const r = d.email.rows;
    return [
      [r.name, q.name],
      [r.phone, toIntl(q.phone)],
      [r.email, q.email],
      [r.service, serviceTitle(d, q.service)],
      [r.size, q.size ? d.sizes[q.size] : ""],
      [r.from, q.from],
      [r.to, q.to],
      [r.date, q.date ? formatDate(q.date, l) : r.flexible],
      [r.access, q.access],
      [r.extras, q.extras.map((k) => d.extras[k]).join(listSep(l))],
      [r.notes, q.notes],
      [r.contact, d.forms.contactOpts[q.contact]],
    ];
  };

  const L = t.email.rows;
  const waText = [
    lang === "ar" ? `السلام عليكم، أرسلت طلب عرض سعر (${ref}).` : `Hello Mujahid Moving, I sent a quote request (${ref}).`,
    `${L.service}: ${serviceTitle(t, q.service)}`,
    q.size && `${L.size}: ${t.sizes[q.size]}`,
    `${L.from}: ${q.from}`,
    q.to && `${L.to}: ${q.to}`,
    `${L.date}: ${q.date ? formatDate(q.date, lang) : L.flexible}`,
    q.extras.length > 0 && `${L.extras}: ${q.extras.map((k) => t.extras[k]).join(listSep(lang))}`,
    `${L.name}: ${q.name}`,
  ]
    .filter(Boolean)
    .join("\n");

  return deliver({
    lang,
    subject: `New quote: ${serviceTitle(en, q.service)}, ${q.from} · ${q.name} (${ref})`,
    title: "New quotation request",
    ref,
    rows: rowsIn(en, "en"),
    customerRows: rowsIn(t, lang),
    customer: { name: q.name, phone: q.phone, email: q.email },
    customerIntro: t.email.quoteIntro,
    waText,
  });
}

// ---------- Sell items ----------

export async function submitSell(_prev: FormState, formData: FormData): Promise<FormState> {
  const lang = localeOf(formData);
  const t = dictionaries[lang];
  const v = t.validation;
  const blocked = await guard(formData, "MS", v);
  if (blocked) return blocked;

  const f = fields(v);
  const schema = z.object({
    name: f.name,
    phone: f.phone,
    area: z.string(v.area).trim().min(2, v.area).max(80, v.tooLong),
    items: z.string(v.items).trim().min(3, v.items).max(1500, v.tooLong),
    condition: z.enum(["like-new", "good", "fair", "mixed"], v.invalid).default("good"),
    leaving: f.date,
    notes: f.opt(800),
  });

  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return invalid(parsed.error, formData, v);
  const s = parsed.data;
  const ref = makeRef("MS");

  const waText =
    lang === "ar"
      ? `السلام عليكم، أرغب في بيع بعض الأغراض (${ref}).\nالمنطقة: ${s.area}\nالأغراض: ${s.items}\nسأرسل الصور هنا.`
      : `Hello Mujahid Moving, I want to sell some items (${ref}).\nArea: ${s.area}\nItems: ${s.items}\nI'll send photos here.`;

  return deliver({
    lang,
    subject: `Sell request: ${s.area} · ${s.name} (${ref})`,
    title: "Customer wants to sell items",
    ref,
    rows: [
      ["Name", s.name],
      ["Phone", toIntl(s.phone)],
      ["Area", s.area],
      ["Items", s.items],
      ["Condition", en.forms.sell.conditions[s.condition]],
      ["Needs to clear by", s.leaving ? formatDate(s.leaving, "en") : ""],
      ["Notes", s.notes],
    ],
    customerRows: [],
    customer: { name: s.name, phone: s.phone },
    customerIntro: "",
    waText,
  });
}

// ---------- Contact ----------

export async function submitContact(_prev: FormState, formData: FormData): Promise<FormState> {
  const lang = localeOf(formData);
  const t = dictionaries[lang];
  const v = t.validation;
  const blocked = await guard(formData, "MC", v);
  if (blocked) return blocked;

  const f = fields(v);
  const schema = z.object({
    name: f.name,
    phone: f.phone,
    email: f.email,
    message: z.string(v.message).trim().min(5, v.message).max(1500, v.tooLong),
  });

  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return invalid(parsed.error, formData, v);
  const c = parsed.data;
  const ref = makeRef("MC");
  const rows = (d: Dict): Row[] => [
    [d.email.rows.name, c.name],
    [d.email.rows.phone, toIntl(c.phone)],
    [d.email.rows.email, c.email],
    [d.email.rows.message, c.message],
  ];

  return deliver({
    lang,
    subject: `Website message from ${c.name} (${ref})`,
    title: "New message from the website",
    ref,
    rows: rows(en),
    customerRows: rows(t),
    customer: { name: c.name, phone: c.phone, email: c.email },
    customerIntro: t.email.contactIntro,
    waText:
      lang === "ar"
        ? `السلام عليكم، أرسلت رسالة عبر موقعكم (${ref}).\n${c.message}`
        : `Hello Mujahid Moving, I sent a message on your website (${ref}).\n${c.message}`,
  });
}
