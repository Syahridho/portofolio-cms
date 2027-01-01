import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE, isValidSession } from "@/lib/session";

export function middleware(request: NextRequest) {
  const session = isValidSession(request.cookies.get(SESSION_COOKIE)?.value);
  const pathname = request.nextUrl.pathname;

  if (pathname.startsWith("/dashboard")) {
    if (!session) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  if (pathname === "/login") {
    if (session) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  const localeCookie = request.cookies.get("locale");
  if (!localeCookie) {
    const response = NextResponse.next();
    response.cookies.set({
      name: "locale",
      value: "en",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
    return response;
  }

  return NextResponse.next();
}

export const config = {
  runtime: "nodejs", // jsonwebtoken tidak berjalan di Edge
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
