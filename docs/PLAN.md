# Build Plan

Status key: [x] done · [ ] to do

## Phase 1: Foundation and all core pages (this session)
- [x] PRD and plan
- [x] Dependencies: nodemailer, zod, lucide-react
- [x] Design tokens, fonts, and global styles (Tailwind v4 `@theme`)
- [x] `lib/site.ts`: the single source for business details, services, areas, and Buy & Sell categories
- [x] `lib/whatsapp.ts`: `wa.me` and `tel:` link builders
- [x] Layout: header with mobile menu, footer, floating WhatsApp button, mobile call bar
- [x] Home page
- [x] Services overview and `/services/[slug]` (statically generated)
- [x] Buy & Sell page with sell-request form
- [x] About page
- [x] Quote page: multi-section form, Server Action, email to business and customer, WhatsApp handoff
- [x] Contact page with message form
- [x] 404 page
- [x] SEO: metadata, sitemap, robots, JSON-LD
- [x] `.env.example` and README setup notes
- [x] Production build passes

## Phase 2: Content and trust (needs material from the owner)
- [ ] Owner to confirm: opening hours (currently "7 days, 7 AM–10 PM"), AC removal/fitting, the "same day" reply promise
- [ ] Real "Who we are" story for the About page (TODO in `lib/i18n/en.ts`, then translated)
- [x] Image system: 18 slots, placeholders, Pexels stock fetcher, AI/real-photo override (`docs/IMAGE-PROMPTS.md`)
- [x] Stock photos: all 18 slots filled from Wikimedia Commons, with credits at `/credits`
- [ ] AI images for the slots stock can't cover well (prompts in `docs/IMAGE-PROMPTS.md`)
- [ ] Real photos of the team, trucks and jobs, replacing AI and stock in `public/images/ai/`
- [ ] Logo (an SVG wordmark is in place until then)
- [ ] Business email address and domain, set in `lib/site.ts` and `.env`
- [ ] Real customer reviews, for example from a Google Business Profile
- [ ] Google Maps embed or a link to the business location

## Phase 3: Growth
- [x] Arabic version (RTL) at `/ar`, with a language switcher, hreflang, Arabic form errors and an Arabic customer email
- [ ] **Native-speaker review of `lib/i18n/ar.ts`**, including the Arabic brand name (draft until then)
- [ ] Analytics (Vercel Analytics or GA4) plus WhatsApp and call click events
- [ ] Buy & Sell stock list: a simple JSON/CMS-driven catalogue of items with photos and prices
- [ ] Photo upload on the sell form, sent as email attachments
- [ ] Area landing pages (for example "Movers in Al Wakrah") for local SEO
- [ ] Opengraph image generation per page

## Phase 4: Launch
- [ ] Domain and DNS, deploy (Vercel)
- [ ] SMTP with an SPF/DKIM-verified sender
- [ ] Google Business Profile linked to the site
- [ ] Search Console and sitemap submission
- [ ] Lighthouse pass of 90 or more on mobile
