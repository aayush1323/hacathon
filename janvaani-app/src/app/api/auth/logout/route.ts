import { NextRequest, NextResponse } from "next/server";
import { destroyAllUserSessions } from "@/lib/db";
import { verifyAccessToken } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    // Try to destroy server-side sessions for the current user
    const token = request.cookies.get("jv_access_token")?.value;
    if (token) {
      const payload = await verifyAccessToken(token);
      if (payload?.userId) {
        await destroyAllUserSessions(payload.userId);
      }
    }

    // Always clear all cookies regardless of token validity
    const response = NextResponse.json({ success: true, message: "Signed out successfully." });
    const secure   = process.env.NODE_ENV === "production";

    const cookieOpts = { httpOnly: true, secure, sameSite: "lax" as const, path: "/", maxAge: 0, expires: new Date(0) };
    response.cookies.set("jv_access_token",  "", { ...cookieOpts });
    response.cookies.set("jv_refresh_token", "", { ...cookieOpts });
    response.cookies.set("jv_role",          "", { ...cookieOpts, httpOnly: false });

    return response;
  } catch (err) {
    console.error("[LOGOUT]", err);
    // Even if something fails, still clear cookies
    const response = NextResponse.json({ success: true });
    response.cookies.set("jv_access_token",  "", { maxAge: 0, path: "/" });
    response.cookies.set("jv_refresh_token", "", { maxAge: 0, path: "/" });
    response.cookies.set("jv_role",          "", { maxAge: 0, path: "/" });
    return response;
  }
}
