import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PROTECTED  = ["/dashboard","/report","/track","/chat","/leaderboard","/community","/admin","/superadmin","/profile","/emergency","/officer"];
const AUTH_ONLY  = ["/login","/register","/forgot-password","/verify-otp"];
const ADMIN_ONLY = ["/admin","/superadmin"];
const OFFICER_ONLY = ["/officer"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token  = request.cookies.get("jv_access_token")?.value;
  const role   = request.cookies.get("jv_role")?.value;
  const isAuth = !!token;

  if (AUTH_ONLY.some(r => pathname.startsWith(r)) && isAuth) {
    const dest = role === "admin" || role === "superadmin" ? "/admin" : role === "officer" ? "/officer" : "/dashboard";
    return NextResponse.redirect(new URL(dest, request.url));
  }

  if (PROTECTED.some(r => pathname.startsWith(r)) && !isAuth) {
    const url = new URL("/login", request.url);
    url.searchParams.set("from", pathname);
    return NextResponse.redirect(url);
  }

  if (ADMIN_ONLY.some(r => pathname.startsWith(r)) && isAuth && role !== "admin" && role !== "superadmin") {
    const dest = role === "officer" ? "/officer" : "/dashboard";
    return NextResponse.redirect(new URL(dest, request.url));
  }

  if (OFFICER_ONLY.some(r => pathname.startsWith(r)) && isAuth && role !== "officer" && role !== "admin" && role !== "superadmin") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon\\.ico|.*\\.png|.*\\.svg|.*\\.webp).*)"],
};
