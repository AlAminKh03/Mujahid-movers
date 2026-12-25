import { NextResponse, type NextRequest } from "next/server";
import { isServiceSlug } from "@/lib/site";

// English lives at clean URLs (/services); Arabic at /ar/... .
// Internally every page sits under app/[lang], so English requests are
// rewritten to /en/... and anyone visiting /en/... is redirected back.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // The service page reads its slug inside <Suspense> (for instant navigation), by which time
  // a 200 has already been sent. So reject unknown slugs here: rewriting to a path no route
  // owns lands on [lang]/[...missing], which renders that language's not-found page with a 404.
  const service = pathname.match(/^(?:\/(ar|en))?\/services\/([^/]+)\/?$/);
  if (service && !isServiceSlug(service[2])) {
    const url = request.nextUrl.clone();
    url.pathname = `/${service[1] ?? "en"}/unknown-service`;
    return NextResponse.rewrite(url, { status: 404 });
  }

  if (pathname === "/en" || pathname.startsWith("/en/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }

  if (pathname === "/ar" || pathname.startsWith("/ar/")) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = `/en${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Skip Next internals, metadata routes and anything that looks like a file.
  matcher: ["/((?!_next|api|favicon.ico|sitemap.xml|robots.txt|.*\\..*).*)"],
};
