
import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth";

export function proxy(request) {
  const { pathname } = request.nextUrl;
  const hasSessionCookie = Boolean(
    request.cookies.get(SESSION_COOKIE)?.value
  );

  // 1. Admin API endpoints
  if (pathname.startsWith("/api/admin")) {
    if (!hasSessionCookie) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    return NextResponse.next();
  }

  // 2. Allow all other API endpoints
  if (pathname.startsWith("/api")) {
    return NextResponse.next();
  }

  // 3. Admin protected page routes
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (!hasSessionCookie) {
      const loginUrl = new URL("/login", request.url);
      return NextResponse.redirect(loginUrl);
    }

    const response = NextResponse.next();

    response.headers.set(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0"
    );
    response.headers.set("Pragma", "no-cache");
    response.headers.set("Expires", "0");

    return response;
  }

  // 4. Public website routes
  // Do not delete the admin session cookie.
  return NextResponse.next();
}

export { proxy as middleware };

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|images/|icons/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|woff|woff2|ttf)$).*)",
  ],
};
