import Image from "next/image";
import { Package } from "lucide-react";
import { imageSlots, type ImageSlot } from "@/lib/images";
import manifestJson from "@/lib/images.manifest.json";

type Entry = { src: string; width: number; height: number; source: "ai" | "stock" };
const manifest = manifestJson as Partial<Record<ImageSlot, Entry>>;

/** True when any slot is filled with a Pexels stock photo (used for the footer credit). */
export function usesStockPhotos() {
  return Object.values(manifest).some((e) => e?.source === "stock");
}

/**
 * A slot-based photo, cropped to the slot's aspect ratio.
 * Until an image exists for the slot, a styled placeholder keeps the layout intact.
 */
export function Photo({
  slot,
  alt,
  sizes = "100vw",
  className = "",
  eager = false,
  aspect,
}: {
  slot: ImageSlot;
  alt: string;
  sizes?: string;
  className?: string;
  /** Above-the-fold image: load immediately with high priority. */
  eager?: boolean;
  /** Override the slot's aspect ratio, e.g. "16/9". */
  aspect?: string;
}) {
  const entry = manifest[slot];
  const ratio = aspect ?? imageSlots[slot].aspect;

  return (
    <div className={`relative overflow-hidden bg-paper-2 ${className}`} style={{ aspectRatio: ratio }}>
      {entry ? (
        <Image
          src={entry.src}
          alt={alt}
          fill
          sizes={sizes}
          className="object-cover"
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : undefined}
        />
      ) : (
        <div role="img" aria-label={alt} className="absolute inset-0 grid place-items-center">
          <div className="tape absolute -start-6 top-5 h-5 w-28 -rotate-12 opacity-70" aria-hidden />
          <div className="absolute inset-3 rounded-[10px] border-[1.5px] border-dashed border-ink/15" aria-hidden />
          <Package className="size-10 text-ink/20" strokeWidth={1.25} aria-hidden />
        </div>
      )}
    </div>
  );
}
