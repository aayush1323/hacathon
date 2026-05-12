import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { signAccessToken, signRefreshToken, getDashboardRoute } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { fullName, email, phone, password, role, ward, city, state, preferredLanguage, latitude, longitude, address } = body;

    if (!fullName || !email || !phone || !password || !role) {
      return NextResponse.json({ error: "All required fields must be provided." }, { status: 400 });
    }

    // Duplicate checks
    const existingEmail = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
    if (existingEmail) return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    
    const existingPhone = await prisma.user.findUnique({ where: { phone: phone.replace(/\D/g, "").slice(-10) } });
    if (existingPhone) return NextResponse.json({ error: "An account with this phone number already exists." }, { status: 409 });

    // Validate password strength
    if (password.length < 8 || !/[A-Z]/.test(password) || !/[0-9]/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
      return NextResponse.json({ error: "Password does not meet strength requirements." }, { status: 400 });
    }

    const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS || "12");
    const passwordHash  = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const id            = `usr_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;

    const user = await prisma.user.create({
      data: {
        fullName, email: email.toLowerCase().trim(),
        phone: phone.replace(/\D/g, "").slice(-10),
        passwordHash, role,
        preferredLanguage: preferredLanguage || "English",
        ward: ward || "Not specified", city: city || "Not specified", state: state || "Not specified",
        address: address || "", latitude: latitude ?? null, longitude: longitude ?? null,
        phoneVerified: true, // phone verified via OTP in step 5
      }
    });

    const jwtPayload = { userId: user.id, email: user.email, role: user.role as "citizen"|"officer"|"admin", name: fullName, ward: user.ward };
    const [access, refresh] = await Promise.all([signAccessToken(jwtPayload), signRefreshToken(jwtPayload)]);

    const userData = {
      userId: user.id, name: fullName, email: user.email, role: user.role,
      ward: `${user.ward}, ${user.city}`, points: user.points, badge: user.badge,
      preferredLanguage: user.preferredLanguage, avatar: "",
      city: user.city, state: user.state,
    };

    const response = NextResponse.json({ success: true, user: userData, accessToken: access, redirectTo: getDashboardRoute(role) });
    const secure   = process.env.NODE_ENV === "production";
    response.cookies.set("jv_access_token",  access,  { httpOnly: true,  secure, sameSite: "lax", path: "/" });
    response.cookies.set("jv_refresh_token", refresh, { httpOnly: true,  secure, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
    response.cookies.set("jv_role",          role,    { httpOnly: false, secure, sameSite: "lax", path: "/" });
    return response;
  } catch (err) {
    console.error("[REGISTER]", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
