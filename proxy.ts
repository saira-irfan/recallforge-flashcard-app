import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "./auth.config";
import { ROLE_HOME } from "./lib/constants";

const { auth } = NextAuth(authConfig);

const PROTECTED_PREFIXES = ["/dashboard", "/admin", "/instructor", "/progress", "/create"];
const AUTH_PAGES = ["/login", "/register"];

export const proxy = auth((req) => {
  const { pathname, search } = req.nextUrl;
  const session = req.auth;
  const isLoggedIn = Boolean(session?.user);
  const role = session?.user?.role ?? "USER";

  const isAuthPage = AUTH_PAGES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  const isAdminRoute =
    pathname === "/admin" || pathname.startsWith("/admin/");
  const isInstructorRoute =
    pathname === "/instructor" || pathname.startsWith("/instructor/");

  if (isAuthPage && isLoggedIn) {
    const target = ROLE_HOME[role] ?? "/dashboard";
    return NextResponse.redirect(new URL(target, req.url));
  }

  if (isProtected && !isLoggedIn) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  if (isAdminRoute && isLoggedIn && role !== "ADMIN") {
    return NextResponse.redirect(new URL("/forbidden", req.url));
  }

  if (
    isInstructorRoute &&
    isLoggedIn &&
    role !== "INSTRUCTOR" &&
    role !== "ADMIN"
  ) {
    return NextResponse.redirect(new URL("/forbidden", req.url));
  }

  return NextResponse.next();
});

export default proxy;

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
    "/instructor/:path*",
    "/progress/:path*",
    "/create/:path*",
    "/login",
    "/register",
  ],
};
