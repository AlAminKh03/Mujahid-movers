"use client";

// Client-side so the prerendered shell doesn't depend on the current time
// (Cache Components disallows new Date() during prerender). The fallback is
// what ships in static HTML; the real year replaces it after hydration.
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

export function Year() {
  const year = useSyncExternalStore(
    subscribe,
    () => new Date().getFullYear(),
    () => 2026,
  );
  return <>{year}</>;
}
