# Image prompts

Every image on the site has a **slot**. A slot is filled by, in order of priority:

1. `public/images/ai/<slot>.jpg` (or `.png`/`.webp`): **AI-generated images or real photos you add**
2. `public/images/stock/<slot>.jpg`: stock photos. **All 18 slots are currently filled from Wikimedia Commons** (public domain, CC0, CC BY, CC BY-SA). Authors and licences are recorded in `public/images/stock/credits.json` and shown on the `/credits` page, which the CC licences require, so keep that page live while these photos are used. `npm run images:fetch` can also pull from Pexels if you add a key.
3. Nothing: a styled placeholder, so the layout never breaks

After adding or replacing files, run `npm run images:build` (it also runs automatically before every `npm run build`).

## How to generate

Use ChatGPT (image generation) or Google Gemini (Nano Banana). For each slot:

1. Paste the **shared style** and then the slot's prompt.
2. Ask for the aspect ratio listed.
3. Download the image and save it as `public/images/ai/<slot>.jpg`, using the exact filename shown.
4. Check it at full size before keeping it (see the checklist at the bottom).

Images are cropped to the slot's aspect ratio automatically, so keep the subject near the centre.

### Shared style (paste before every prompt)

> Photorealistic photograph, natural soft daylight, warm neutral palette (cream, sand, light wood) with a few deep maroon accents. Modern apartment or villa in Doha, Qatar: clean, bright, uncluttered. 35mm lens, shallow depth of field, editorial look, not a staged stock photo. No text, no logos, no brand names, no watermarks. People only from behind or the side, with no faces in focus. Any truck is a white hoodless cab-over light truck with an open dropside bed (flat, upright front with the cab over the engine, like a Kia K2500/K4000), loads roped down on the open bed. Never a truck with a bonnet or hood.

> **Trucks:** the company runs hoodless (cab-over) Kia-style dropside trucks. The `about`, `service-loading-unloading` and `service-transportation` slots now use the owner's own truck photos (AI-upscaled to 4K, cropped to 16:9), so only regenerate them if you have no better real photo. Every truck in an image, and the truck icon (`CabOverTruck` in `components/icons.tsx`), must have a flat front with no bonnet. Reject any generated image that shows a truck with a hood.

## Slots

| Slot (filename) | Ratio | Where it shows | Prompt |
|---|---|---|---|
| `hero` | 4:3 | Home, top (behind the quick-quote card) | Two movers in plain dark-maroon work t-shirts carrying a wrapped sofa through the doorway of a bright modern flat. Stacked cardboard boxes sealed with brown tape in the foreground. Seen from behind and side. |
| `move` | 16:10 | Home, "Moving" card | A living room mid-move: neatly stacked, labelled cardboard boxes, a rolled rug, furniture wrapped in stretch film and moving blankets. Calm, organised, warm light from a large window. |
| `buysell` | 16:10 | Home "Buy & Sell" card, Buy & Sell page | A small, tidy used-furniture showroom: a good-condition fabric sofa, a wooden dining set, a wardrobe and a split AC unit on the floor, arranged neatly. Clean concrete floor, warm light. |
| `about` | 16:9 | About page | The open dropside bed of a white hoodless cab-over light truck being loaded with wrapped furniture and boxes, parked outside a modern villa with sandy-coloured walls. Movers seen from behind. |
| `service-house-villa-flat-moving` | 16:9 | Home-moving page | Entrance hall of a modern villa during a move: boxes, a wrapped mirror leaning on the wall, a mover in a maroon t-shirt carrying a box towards the door, seen from behind. |
| `service-office-moving` | 16:9 | Office-moving page | An office floor being packed after hours: desks with monitors wrapped in bubble wrap, crates of files labelled with coloured tape, office chairs grouped together. |
| `service-packing-wrapping` | 16:9 | Packing page | Close-up of hands sealing a cardboard box with brown packing tape on a table, with a roll of bubble wrap and wrapped glassware next to it. |
| `service-furniture-carpentry` | 16:9 | Carpentry page | Close-up of hands using a cordless screwdriver to assemble a wooden wardrobe panel, with small screws in a labelled zip bag beside it. |
| `service-loading-unloading` | 16:9 | Loading page | Two workers loading stacked boxes and a wrapped fridge onto the open bed of a hoodless cab-over dropside truck using a hand trolley and a ramp, seen from the side. Daylight, sandy street. |
| `service-transportation` | 16:9 | Transport page | A clean white hoodless cab-over light truck with an open dropside bed and a flat upright front, load roped down (no logo) driving on a modern Doha road at golden hour, with palm trees and modern towers soft in the background. |
| `cat-sofas` | 4:3 | Buy & Sell category | A good-condition grey three-seater fabric sofa in a bright room, plain background. |
| `cat-bedroom` | 4:3 | Buy & Sell category | A made double bed with a wooden headboard and a white two-door wardrobe, simple bright bedroom. |
| `cat-dining` | 4:3 | Buy & Sell category | A wooden dining table with six chairs in a bright room, plain wall. |
| `cat-ac` | 4:3 | Buy & Sell category | A white split air-conditioner indoor unit mounted high on a plain light wall, clean and modern. |
| `cat-kitchen` | 4:3 | Buy & Sell category | A stainless-steel double-door refrigerator in a clean modern kitchen. |
| `cat-laundry` | 4:3 | Buy & Sell category | A white front-loading washing machine in a tidy laundry corner. |
| `cat-electronics` | 4:3 | Buy & Sell category | A wall-mounted flat-screen TV (screen off) above a low wooden TV unit in a living room. |
| `cat-office` | 4:3 | Buy & Sell category | A simple office desk with a black ergonomic office chair, bright room. |

## Before you keep an image

- [ ] No extra fingers, melted hands, warped furniture or garbled text, checked at 100% zoom.
- [ ] No logos or brand names (AC and fridge brands included).
- [ ] No recognisable faces.
- [ ] It doesn't pretend to be something it isn't. AI images show the *kind* of work, so **don't caption them as "our team" or "our truck"**. Replace them with real photos of Mujahid's crew and vehicles as soon as you have them, because real photos build more trust than any generated image.

## Real photos (best option)

When the owner sends real photos, save them in `public/images/ai/` with the same slot names. They take priority over stock exactly like AI images. Phone photos are fine: landscape orientation, good daylight, a tidy scene.
