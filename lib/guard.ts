import "server-only";

// Basic in-memory rate limit. Good enough for a single server or a warm
// serverless instance; swap for Upstash/Redis if spam becomes a problem.
const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 6;

export function rateLimited(key: string) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_HITS;
}

/** Honeypot filled, or form submitted faster than a human could fill it. */
export function looksLikeBot(formData: FormData) {
  if (String(formData.get("company_website") ?? "").trim() !== "") return true;
  const started = Number(formData.get("_t"));
  if (started && Date.now() - started < 2500) return true;
  return false;
}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function makeRef(prefix = "MM") {
  // Date in Qatar time, e.g. "2026-11-07" -> "261107"
  const ymd = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Qatar" }).slice(2).replaceAll("-", "");
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  const rand = Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
  return `${prefix}-${ymd}-${rand}`;
}
