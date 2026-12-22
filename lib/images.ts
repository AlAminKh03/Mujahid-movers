// Image slots used across the site. Each slot is filled by (in order of priority):
//   1. public/images/ai/<slot>.(jpg|png|webp)     ← AI-generated or real photos you add
//   2. public/images/stock/<slot>.jpg             ← downloaded by `npm run images:fetch`
// then `npm run images:build` (also runs before every build) writes lib/images.manifest.json.
// Prompts for the AI versions are in docs/IMAGE-PROMPTS.md.

export const imageSlots = {
  hero: { aspect: "4/3", query: "movers carrying boxes apartment", orientation: "landscape" },
  move: { aspect: "16/10", query: "moving boxes living room", orientation: "landscape" },
  buysell: { aspect: "16/10", query: "used furniture sofa showroom", orientation: "landscape" },
  about: { aspect: "16/9", query: "moving truck loading furniture", orientation: "landscape" },

  "service-house-villa-flat-moving": { aspect: "16/9", query: "family moving house boxes", orientation: "landscape" },
  "service-office-moving": { aspect: "16/9", query: "office moving boxes desks", orientation: "landscape" },
  "service-packing-wrapping": { aspect: "16/9", query: "packing tape cardboard box bubble wrap", orientation: "landscape" },
  "service-furniture-carpentry": { aspect: "16/9", query: "assembling furniture screwdriver", orientation: "landscape" },
  "service-loading-unloading": { aspect: "16/9", query: "workers loading truck boxes", orientation: "landscape" },
  "service-transportation": { aspect: "16/9", query: "box truck road", orientation: "landscape" },

  "cat-sofas": { aspect: "4/3", query: "sofa", orientation: "landscape" },
  "cat-bedroom": { aspect: "4/3", query: "bedroom bed wardrobe", orientation: "landscape" },
  "cat-dining": { aspect: "4/3", query: "dining table chairs", orientation: "landscape" },
  "cat-ac": { aspect: "4/3", query: "split air conditioner wall", orientation: "landscape" },
  "cat-kitchen": { aspect: "4/3", query: "refrigerator kitchen", orientation: "landscape" },
  "cat-laundry": { aspect: "4/3", query: "washing machine", orientation: "landscape" },
  "cat-electronics": { aspect: "4/3", query: "television living room", orientation: "landscape" },
  "cat-office": { aspect: "4/3", query: "office desk chair", orientation: "landscape" },
} as const;

export type ImageSlot = keyof typeof imageSlots;

/** Same order as `categories` in the dictionaries. */
export const categorySlots = [
  "cat-sofas",
  "cat-bedroom",
  "cat-dining",
  "cat-ac",
  "cat-kitchen",
  "cat-laundry",
  "cat-electronics",
  "cat-office",
] as const satisfies readonly ImageSlot[];
