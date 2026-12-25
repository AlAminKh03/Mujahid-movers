import {
  Building2,
  Forklift,
  Hammer,
  House,
  Package,
  Repeat,
  createLucideIcon,
  type LucideProps,
} from "lucide-react";
import type { IconName } from "@/lib/site";

/**
 * The company's own truck: a hoodless (cab-over) light truck with an open dropside bed and a
 * load on it, like a Kia K2500/K4000. The cab sits on top of the engine, so the front is flat
 * and upright with no bonnet. Lucide's own `Truck` has a sloped nose and a closed box, so don't
 * swap back to it. Same 24px grid and stroke style as the Lucide set.
 */
export const CabOverTruck = createLucideIcon("cab-over-truck", [
  ["path", { d: "M14 18V8a1 1 0 0 1 1-1h4.5A2.5 2.5 0 0 1 22 9.5V17a1 1 0 0 1-1 1h-2", key: "cab" }],
  ["path", { d: "M18 7v4h4", key: "window" }],
  ["path", { d: "M14 13H2v4a1 1 0 0 0 1 1h2", key: "bed" }],
  ["path", { d: "M9 18h5", key: "chassis" }],
  ["rect", { x: "3", y: "7", width: "5", height: "6", rx: "1", key: "load-tall" }],
  ["rect", { x: "9", y: "9.5", width: "3.5", height: "3.5", rx: "1", key: "load-small" }],
  ["circle", { cx: "17", cy: "18", r: "2", key: "wheel-front" }],
  ["circle", { cx: "7", cy: "18", r: "2", key: "wheel-back" }],
]);

const map = {
  home: House,
  building: Building2,
  package: Package,
  hammer: Hammer,
  dolly: Forklift,
  truck: CabOverTruck,
  repeat: Repeat,
} satisfies Record<IconName, React.ComponentType<LucideProps>>;

export function ServiceIcon({ name, ...props }: { name: IconName } & LucideProps) {
  const Icon = map[name];
  return <Icon strokeWidth={1.75} aria-hidden {...props} />;
}

export function WhatsAppIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M19.05 4.91A9.82 9.82 0 0 0 12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.91-7.01Zm-7.01 15.24h-.01a8.23 8.23 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.25-8.23 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.22-8.23 8.22Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.16.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48a.92.92 0 0 0-.66.31c-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.24 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.29Z" />
    </svg>
  );
}

/** Flag of Qatar (11:28): maroon field, white hoist band with 9 points. */
export function QatarFlag({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 11" className={className} aria-hidden>
      <rect width="28" height="11" fill="#8A1538" />
      <path
        fill="#fff"
        d="M0 0H7L10 .611 7 1.222 10 1.833 7 2.444 10 3.056 7 3.667 10 4.278 7 4.889 10 5.5 7 6.111 10 6.722 7 7.333 10 7.944 7 8.556 10 9.167 7 9.778 10 10.389 7 11H0Z"
      />
    </svg>
  );
}

/**
 * Brand mark: an "M" drawn as two rooflines (homes) over a packed box, on a maroon tile.
 * Same artwork as app/icon.svg, so keep the two in step.
 */
export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <rect width="40" height="40" rx="10" fill="#8A1538" />
      <path
        d="M9.5 30V17.5L15 11.5L20 17L25 11.5L30.5 17.5V30"
        fill="none"
        stroke="#fff"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="15.5" y="21.5" width="9" height="8.5" rx="1.2" fill="#C9A26B" />
      <path d="M20 21.5v3.6" stroke="#8A1538" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** Logo lockup: mark + "Mujahid Moving" + Qatar flag, with a small tagline. Always left-to-right. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span dir="ltr" className={`logo inline-flex items-center gap-2 sm:gap-2.5 ${className}`}>
      <LogoMark className="size-[34px] shrink-0 sm:size-10" />
      <span className="flex flex-col gap-1">
        <span className="logo-name flex items-center gap-1.5 whitespace-nowrap text-[1.08rem] font-bold leading-none tracking-tight sm:gap-2 sm:text-[1.2rem]">
          <span>
            Mujahid<span className="text-maroon"> Moving</span>
          </span>
          <QatarFlag className="h-[0.62rem] w-auto shrink-0 rounded-[1.5px] shadow-[0_0_0_1px_rgba(0,0,0,.12)] sm:h-[0.7rem]" />
          <span className="sr-only">Qatar</span>
        </span>
        <span className="logo-tagline hidden whitespace-nowrap text-[0.6rem] font-semibold uppercase leading-none opacity-60 sm:block">
          Movers &amp; Packers · Qatar
        </span>
      </span>
    </span>
  );
}
