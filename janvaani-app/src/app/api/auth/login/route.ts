import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signAccessToken, signRefreshToken, getDashboardRoute } from "@/lib/auth";

function setCookies(
  response: NextResponse,
  access: string,
  refresh: string,
  role: string,
  remember: boolean
) {
  const secure  = process.env.NODE_ENV === "production";
  const maxAge7 = 60 * 60 * 24 * 7;

  response.cookies.set("jv_access_token",  access,  { httpOnly: true,  secure, sameSite: "lax", path: "/", maxAge: remember ? maxAge7 : undefined });
  response.cookies.set("jv_refresh_token", refresh, { httpOnly: true,  secure, sameSite: "lax", path: "/", maxAge: maxAge7 });
  response.cookies.set("jv_role",          role,    { httpOnly: false, secure, sameSite: "lax", path: "/", maxAge: remember ? maxAge7 : undefined });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, remember } = body as { email?: string; password?: string; remember?: boolean };

    if (!email || !password) {
      return NextResponse.json({ error: "Email/phone and password are required." }, { status: 400 });
    }

    // Find user by email OR phone
    const isPhone = /^[6-9]\d{9}$/.test(email.trim());
    const user = await prisma.user.findFirst({
      where: isPhone ? { phone: email.trim() } : { email: email.trim() }
    });

    if (!user) {
      return NextResponse.json({ error: "Invalid credentials. Please try again." }, { status: 401 });
    }

    // Real bcrypt comparison
    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return NextResponse.json({ error: "Invalid credentials. Please try again." }, { status: 401 });
    }

    const jwtPayload = { userId: user.id, email: user.email, role: user.role, name: user.fullName, ward: user.ward };
    const [access, refresh] = await Promise.all([signAccessToken(jwtPayload), signRefreshToken(jwtPayload)]);

    const userData = {
      userId: user.id, name: user.fullName, email: user.email, role: user.role,
      ward: `${user.ward}, ${user.city}`, points: user.points, badge: user.badge,
      preferredLanguage: user.preferredLanguage, avatar: user.avatar,
      city: user.city, state: user.state,
    };

    const response = NextResponse.json({ success: true, user: userData, accessToken: access, redirectTo: getDashboardRoute(user.role) });
    setCookies(response, access, refresh, user.role, !!remember);
    return response;
  } catch (err) {
    console.error("[LOGIN]", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
