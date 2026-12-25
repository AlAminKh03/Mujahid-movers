# Showcase

## `mockups/`: ready to present

Branded compositions with the site in device frames. JPEG, 2× resolution.

| File | Size | Use it for |
|---|---|---|
| `01-hero.jpg` | 3200 × 2000 | Portfolio cover, pitch title slide: laptop and two phones, English and Arabic |
| `02-mobile-first.jpg` | 3200 × 2000 | Showing the phone experience: menu, home, quote wizard, buy & sell |
| `03-bilingual.jpg` | 3200 × 2000 | English vs Arabic (right-to-left), desktop and phone |
| `04-pages.jpg` | 3200 × 2000 | Range of pages: services, buy & sell, quote, service detail |
| `05-full-home-page.jpg` | 3200 × 2000 | The entire phone home page, top to bottom |
| `06-social-square.jpg` | 2160 × 2160 | Instagram/Facebook "new website" post, English, with the web address and phone numbers |
| `07-social-square-ar.jpg` | 2160 × 2160 | The same post in Arabic |

The browser bars and social posts use `DOMAIN` at the top of the script in `source/mockups.html`, now the real domain `mujahidmovers.com`. The rendered images in `mockups/` still show the old placeholder (`mujahidmoving.com`) until you re-render them (step 3 below).

To redo everything after changing the site or its photos (run from this `showcase/` folder; needs Microsoft Edge):

1. Start the site: `npx next dev -p 3456` from the project folder.
2. Retake the screenshots: `node mockups/source/screenshots.js`. Add names such as `mobile/home` to retake only some.
3. Re-render the mockups: `node mockups/source/render.js mockups/source/mockups.html mockups`. Add scene names such as `hero square` to render only some. It needs an internet connection for Google Fonts.

## `screenshots/`: raw captures

| Folder | Device | Pixels |
|---|---|---|
| `desktop/` | 1440 × 900 laptop, 2× | 2880 × 1800 |
| `mobile/` | 390 × 844 iPhone, 3× | 1170 × 2532 |

`*-full.png` are full-length captures of the whole page. The phone ones hide the sticky bottom bar, and very long pages are saved at a lower scale (the browser cannot capture more than about 16,000 pixels in one go). Each one has a `*-full.sections.json` beside it, listing where the page can be cut without splitting text; the full-page mockup uses it.

The photos on the site are AI-generated (`public/images/ai/`), except the eight buy & sell category photos, which are still Wikimedia Commons stock (see `/credits`). Retake everything after swapping any of them.
