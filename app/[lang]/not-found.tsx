import Link from "next/link";
import { ContactButtons } from "@/components/ui";
import { getI18n } from "@/lib/i18n/server";

export default async function NotFound() {
  const { t, href } = await getI18n();
  const n = t.notFound;
  return (
    <section className="wrap py-20 md:py-32">
      <p className="font-mono text-sm uppercase tracking-[0.2em] text-maroon">{n.kicker}</p>
      <h1 className="mt-4 max-w-3xl text-5xl font-bold leading-[1.05] md:text-7xl">{n.title}</h1>
      <p className="mt-6 max-w-xl text-lg text-ink-2">
        {n.bodyA}{" "}
        <Link href={href("/")} className="font-medium text-maroon underline underline-offset-4">
          {n.home}
        </Link>
        {n.bodyB}
      </p>
      <div className="mt-10">
        <ContactButtons />
      </div>
    </section>
  );
}
