import type { Locale } from "./config";
import en, { type Dict } from "./en";
import ar from "./ar";

export const dictionaries: Record<Locale, Dict> = { en, ar };
