# Mujahid Moving

Website for Mujahid Moving, a moving and shifting company in Qatar. Built with Next.js 16 (App Router, Cache Components), Tailwind v4, Nodemailer and Zod.

See [docs/PRD.md](docs/PRD.md) for requirements and [docs/PLAN.md](docs/PLAN.md) for the roadmap.

## Run it

```bash
npm install
cp .env.example .env.local   # fill in SMTP settings to receive form emails
npm run dev                  # http://localhost:3000
npm run build && npm start   # production
```

## Where things live

| What | Where |
|---|---|
| All English text: pages, services, FAQs, WhatsApp messages, hours, form labels, emails | `lib/i18n/en.ts` |
| All Arabic text (same structure) | `lib/i18n/ar.ts` |
| Phone numbers, email, service slugs and icons | `lib/site.ts` |
| Pages (one tree for both languages) | `app/[lang]/…` |
| Language routing | `proxy.ts` |
| Form handling (quote, sell, contact) | `app/actions.ts` |
| Email templates and SMTP | `lib/mail.ts` |
| Spam protection (honeypot, timing, rate limit) and reference numbers | `lib/guard.ts` |
| Colours, fonts, RTL rules | `app/globals.css` and `app/[lang]/layout.tsx` |

## Languages

- English is at clean URLs (`/services`), and Arabic is at `/ar/...` (`/ar/services`). `proxy.ts` rewrites English requests to the internal `/en/...` routes and redirects anyone who types `/en/...` back to the clean URL.
- Every page has hreflang links, and the sitemap lists both languages.
- The header has a language switch that opens the same page in the other language.
- `ar.ts` must have exactly the same keys as `en.ts`. TypeScript fails the build if a string is missing.
- Forms reply in the visitor's language: validation messages, WhatsApp text and the customer's confirmation email. The owner's email is always in English and includes a **Language** row.

### Arabic review (before launch)

`lib/i18n/ar.ts` is a draft in Modern Standard Arabic, using the terms people in Qatar search for (نقل عفش، فك وتركيب، تغليف). A native speaker should review it. The reviewer only needs that one file, and the instructions are at the top of it. In particular:

- Confirm the Arabic brand name. «مجاهد للنقل» is a placeholder.
- Rewrite anything that reads as translated rather than natural.
- Keep `{placeholders}` exactly as they are.

## Email

Forms send two emails: one to `QUOTE_TO_EMAIL` with reply-to set to the customer and buttons to WhatsApp or call them, and a confirmation copy to the customer if they gave an email address.

If SMTP isn't configured or sending fails, nothing is lost silently. The request is logged on the server, and the customer is asked to send the pre-filled summary on WhatsApp instead.

**Gmail:** turn on 2-step verification, create an App Password, then set `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_USER=<gmail>` and `SMTP_PASS=<app password>`.
