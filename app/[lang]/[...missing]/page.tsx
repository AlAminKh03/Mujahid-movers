import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getI18n } from "@/lib/i18n/server";

// This segment only ever 404s, so there is no navigation for Next.js to validate as instant.
export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.notFound.title, robots: { index: false } };
}

// Any unknown URL inside a language renders that language's not-found page.
export default function CatchAll() {
  notFound();
}
