import { NextRequest, NextResponse } from "next/server";
import { verifyAccessToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("jv_access_token")?.value;
    if (!token) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const payload = await verifyAccessToken(token);
    if (!payload) {
      return NextResponse.json({ error: "Invalid or expired token" }, { status: 401 });
    }

    // Fetch latest user data from database
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        ward: true,
        city: true,
        state: true,
        avatar: true,
        points: true,
        badge: true,
        preferredLanguage: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      user: {
        userId: user.id,
        name: user.fullName,
        email: user.email,
        role: user.role,
        ward: user.ward ? `${user.ward}, ${user.city}` : user.city,
        city: user.city,
        state: user.state,
        avatar: user.avatar,
        points: user.points,
        badge: user.badge,
        preferredLanguage: user.preferredLanguage,
      },
    });
  } catch (err) {
    console.error("[AUTH/ME]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
