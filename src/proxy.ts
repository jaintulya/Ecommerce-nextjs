import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Forwards the requested path via `x-pathname` so protected Server Component
 * layouts can build exact `?callbackUrl=<current path>` login redirects.
 * Auth verification itself remains strictly in layouts, actions, and handlers.
 */
export function proxy(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  const fullPath = `${request.nextUrl.pathname}${request.nextUrl.search}`;
  requestHeaders.set("x-pathname", fullPath);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: [
    "/checkout",
    "/orders",
    "/orders/:path*",
    "/wishlist",
    "/account",
    "/admin",
    "/admin/:path*",
  ],
};
