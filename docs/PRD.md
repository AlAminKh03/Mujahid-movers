# Mujahid Moving — Product Requirements

## 1. What we're building

A marketing and lead-generation website for **Mujahid Moving**, a moving and shifting company working across Qatar. The site has one job: get people who need to move (or who want to buy or sell used furniture and appliances) to **call, WhatsApp, or send a quotation request**, and get that request to the owner straight away.

**Business contact**
- Primary phone / WhatsApp: +974 6669 9806
- Secondary phone: +974 6669 9806
- Coverage: all of Qatar

## 2. Who uses it

| Visitor | What they want | What the site must do |
|---|---|---|
| Expat family moving flat or villa | A price, a date, and to know their things are safe | Clear services, easy quote form, WhatsApp in one tap |
| Office manager | A weekend move with no downtime | Office moving page, a call-back option |
| Someone leaving Qatar | To sell furniture or appliances fast | Buy & Sell page: "we buy your items", WhatsApp photos |
| Someone furnishing a home on a budget | Used sofa, bed, fridge, AC | Buy & Sell page: what's in stock, how to ask |
| Owner (Mujahid) | Leads with enough detail to give a price | Structured email with every field, reply-to set to the customer |

Most visitors are on a phone, often on mobile data. Mobile comes first.

## 3. Pages

| Route | Purpose |
|---|---|
| `/` | Home: hero with call/WhatsApp, services, how it works, why us, buy & sell teaser, areas served, FAQ, quote CTA |
| `/services` | Overview of every service |
| `/services/[slug]` | One page per service (SEO): what's included, process, FAQs, CTA |
| `/buy-sell` | Used furniture and electronics: we buy, we sell, categories, how it works, sell-request form |
| `/about` | Story, how they work, what they promise, coverage |
| `/quote` | Full quotation form, sent by email, with WhatsApp handoff |
| `/contact` | Phones, WhatsApp, email, hours, areas, short message form |
| `404` | Branded not-found page with call/WhatsApp |

**Services** (from the business's own list):
1. House / Villa / Flat moving
2. Office moving
3. Packing, unpacking & wrapping (including furniture and glass items)
4. Furniture carpentry: dismantling, fixing, assembly, removal
5. Loading & unloading
6. Transportation: small and large vehicles

**Buy & Sell categories:** furniture, bedroom sets, sofas, wardrobes, dining sets, ACs (split and window), fridges, washing machines, cookers, TVs and other electronics.

## 4. Functional requirements

### 4.1 Quotation request (`/quote`)
- Fields: name*, phone*, email (optional, for a confirmation copy), service*, property size, moving from*, moving to, preferred date, extra needs (packing, wrapping, dismantling/fixing, glass packing, loading only), floor / lift details, notes, preferred contact method.
- Validated on the client with HTML attributes and on the server with Zod.
- Sent by a Server Action using SMTP (Nodemailer):
  - **To the business:** a structured HTML and plain-text email with reply-to set to the customer.
  - **To the customer** (if they gave an email): a confirmation with a reference number and the contact numbers.
- Every request gets a reference number like `MM-251107-4K7Q`.
- After sending: a success screen with the reference and a **"Continue on WhatsApp"** button that pre-fills the request summary.
- If email is not set up or fails, the user still gets the WhatsApp handoff and an honest message. A lead is never lost silently.
- Spam protection: a honeypot field, a minimum fill time, and a basic per-IP rate limit.
- Service pages can link to `/quote?service=<slug>` to pre-select the service.

### 4.2 Sell request (`/buy-sell`)
- Short form: name, phone, area, item list, condition, notes. Sent by email the same way, tagged as a sell request.
- Photos go through WhatsApp (pre-filled message), which is how people in Qatar already share them.

### 4.3 WhatsApp integration
- A floating WhatsApp button on every page, with a context-aware pre-filled message.
- `wa.me` deep links with encoded messages from the hero, service pages, buy & sell, and the quote success screen.
- `tel:` links for both numbers.

### 4.4 SEO
- Metadata per page, Open Graph, canonical URLs.
- `sitemap.xml` and `robots.txt`.
- LocalBusiness / MovingCompany JSON-LD with phone numbers and area served.
- One statically generated page per service.

## 5. Non-functional requirements
- **Fast:** pages are static wherever possible (Cache Components), small client JS (only the menu and forms are client-side), and fonts through `next/font`.
- **Accessible:** semantic HTML, labelled inputs, visible focus, keyboard-usable menu, AA contrast.
- **Mobile first:** we design for a 360–390px phone first, and larger screens are the enhancement.
  - The first screen shows the headline, a full-width WhatsApp button, and Call / Free quote, with no scrolling needed.
  - A sticky bottom dock (Call · WhatsApp · Free quote) is on every page except `/quote`, where the form's own step bar takes its place.
  - The quote form is a 3-step wizard (the move → the details → your contact info). It asks for contact details last, services are tappable cards, and Back/Next stick to the bottom of the screen.
  - Tap targets are at least 44px, inputs use 16px text (no iOS zoom), and the bars respect the safe area (`viewport-fit=cover`).
  - No page scrolls sideways at 360px. This is checked on every page.
- **Honest content:** no invented reviews, customer counts, or awards. Testimonial and photo slots are filled only with real material from the owner.
- **Configurable:** contact details live in one file (`lib/site.ts`) and SMTP settings in env vars.

## 6. Design direction (to avoid the "AI template" look)
- **Palette:** warm paper off-white, deep ink, and **Qatar maroon** as the signal colour, with a kraft/tape tan accent that nods to boxes and packing tape. No purple gradients and no glassmorphism.
- **Type:** a characterful grotesk for headings (Bricolage Grotesque) and a clean sans for body text. Big confident headings, tight copy.
- **Visual language:** shipping-label and packing-tape motifs (dashed rules, reference stamps, label-style cards), straight edges, generous whitespace. Lucide line icons, no emoji.
- **Copy:** short, direct, and specific to Qatar (areas, villas, summer heat, leaving-Qatar sales). No buzzwords.

## 7. Out of scope for v1 (see PLAN.md for later phases)
- ~~Arabic / RTL version~~ (done: see README › Languages; the copy needs native review)
- Product catalogue with admin panel for Buy & Sell stock
- Photo uploads in forms
- Online booking calendar or payments
- Customer reviews feed (needs real reviews)

## 8. Success metrics
- Quote form completion rate
- WhatsApp click-throughs (tracked once analytics is added)
- Leads per week by channel (form, WhatsApp, call)
