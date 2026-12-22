import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { fill } from "./i18n/config";
import type { Dict } from "./i18n/en";
import { site } from "./site";

let transporter: Transporter | null = null;

export function mailConfigured() {
  return Boolean(
    process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS && process.env.QUOTE_TO_EMAIL,
  );
}

function getTransporter() {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT ?? 465);
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transporter;
}

type Mail = { to: string; subject: string; html: string; text: string; replyTo?: string };

export async function sendMail(mail: Mail) {
  const from = process.env.MAIL_FROM ?? `${site.name} <${process.env.SMTP_USER}>`;
  await getTransporter().sendMail({ from, ...mail });
}

export const businessInbox = () => process.env.QUOTE_TO_EMAIL as string;

// ---------- Templates ----------

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export type Row = [label: string, value: string | undefined];

export function rowsToText(rows: Row[]) {
  return rows
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n");
}

type Dir = "ltr" | "rtl";

function shell(opts: { title: string; brand: string; inner: string; dir: Dir; footer: string }) {
  const align = opts.dir === "rtl" ? "right" : "left";
  const font = opts.dir === "rtl" ? "Tahoma,Arial,sans-serif" : "Arial,Helvetica,sans-serif";
  return `<!doctype html><html dir="${opts.dir}"><body style="margin:0;background:#f6f2ea;font-family:${font};color:#17130f">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f2ea;padding:24px 12px">
<tr><td align="center">
<table role="presentation" dir="${opts.dir}" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fffdf8;border:1px solid #ddd3c1;border-radius:12px;overflow:hidden;text-align:${align}">
<tr><td style="background:#8a1538;padding:20px 24px;color:#fff">
<div style="font-size:12px;letter-spacing:${opts.dir === "rtl" ? "0" : "2px"};text-transform:uppercase;opacity:.8">${esc(opts.brand)}</div>
<div style="font-size:20px;font-weight:bold;margin-top:4px">${esc(opts.title)}</div>
</td></tr>
<tr><td style="height:6px;background:#c9a26b"></td></tr>
<tr><td style="padding:24px">${opts.inner}</td></tr>
<tr><td style="padding:16px 24px;border-top:1px dashed #ddd3c1;font-size:12px;color:#7a7165">
<span dir="ltr">${site.phones.map((p) => esc(p.display)).join(" &middot; ")}</span> &middot; ${esc(opts.footer)}
</td></tr>
</table></td></tr></table></body></html>`;
}

function detailsTable(rows: Row[], dir: Dir) {
  const align = dir === "rtl" ? "right" : "left";
  const pad = dir === "rtl" ? "10px 0 10px 12px" : "10px 12px 10px 0";
  // In RTL, keep Latin-only values (phone numbers, emails) left-to-right, or "+974…" renders as "…974+".
  const val = (v: string) =>
    dir === "rtl" && !/[؀-ۿ]/.test(v) ? `<span dir="ltr" style="unicode-bidi:isolate">${esc(v)}</span>` : esc(v);
  const trs = rows
    .filter(([, v]) => v)
    .map(
      ([k, v]) => `<tr>
<td style="padding:${pad};border-bottom:1px solid #eee6d8;font-size:13px;color:#7a7165;vertical-align:top;width:38%;text-align:${align}">${esc(k)}</td>
<td style="padding:10px 0;border-bottom:1px solid #eee6d8;font-size:14px;white-space:pre-wrap;text-align:${align}">${val(v as string)}</td>
</tr>`,
    )
    .join("");
  return `<table role="presentation" dir="${dir}" width="100%" cellpadding="0" cellspacing="0">${trs}</table>`;
}

const refBadge = (ref: string) =>
  `<strong dir="ltr" style="font-family:monospace;background:#ecdcc2;padding:2px 6px;border-radius:4px">${esc(ref)}</strong>`;

/** The owner's copy. Always English. */
export function businessEmail(opts: { title: string; ref: string; rows: Row[]; waHref: string; telHref: string }) {
  const inner = `
<p style="margin:0 0 16px;font-size:14px">Reference ${refBadge(opts.ref)}</p>
${detailsTable(opts.rows, "ltr")}
<p style="margin:24px 0 0">
<a href="${opts.waHref}" style="display:inline-block;background:#1a9e50;color:#fff;text-decoration:none;padding:10px 16px;border-radius:999px;font-weight:bold;font-size:14px">Reply on WhatsApp</a>
&nbsp;
<a href="${opts.telHref}" style="display:inline-block;background:#17130f;color:#fff;text-decoration:none;padding:10px 16px;border-radius:999px;font-weight:bold;font-size:14px">Call customer</a>
</p>`;
  return shell({ title: opts.title, brand: site.name, inner, dir: "ltr", footer: "All over Qatar" });
}

/** The customer's confirmation, in their language. */
export function customerEmail(opts: { t: Dict; dir: Dir; name: string; ref: string; rows: Row[]; intro: string }) {
  const e = opts.t.email;
  const inner = `
<p style="margin:0 0 12px;font-size:15px">${esc(fill(e.hi, { name: opts.name }))}</p>
<p style="margin:0 0 16px;font-size:15px;line-height:1.7">${esc(opts.intro)}</p>
<p style="margin:0 0 16px;font-size:14px">${esc(e.reference)} ${refBadge(opts.ref)}</p>
${detailsTable(opts.rows, opts.dir)}
<p style="margin:20px 0 0;font-size:14px;line-height:1.7">${esc(fill(e.change, { phone: "⁦" + site.phones[0].display + "⁩" }))}</p>`;
  return shell({ title: e.heading, brand: opts.t.brand, inner, dir: opts.dir, footer: opts.t.common.allQatar });
}
