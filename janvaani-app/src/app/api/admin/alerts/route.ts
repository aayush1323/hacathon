import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAccessToken } from "@/lib/auth";
import { emitter } from "@/lib/realtime";

// GET all alerts
export async function GET() {
  try {
    const alerts = await prisma.alert.findMany({ orderBy: { createdAt: "desc" } });
    return NextResponse.json({ success: true, alerts });
  } catch (err) {
    return NextResponse.json({ error: "Failed to fetch alerts" }, { status: 500 });
  }
}

// POST create alert
export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("jv_access_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const payload = await verifyAccessToken(token);
    if (!payload) return NextResponse.json({ error: "Invalid token" }, { status: 401 });

    const body = await request.json();
    const { title, message, severity, zone } = body;

    if (!title || !message) {
      return NextResponse.json({ error: "Title and message are required" }, { status: 400 });
    }

    const alert = await prisma.alert.create({
      data: {
        title,
        message,
        severity: severity || "Warning",
        zone: zone || "All",
        createdBy: payload.userId,
      },
    });

    emitter.emit("alert:new", alert);
    return NextResponse.json({ success: true, alert }, { status: 201 });
  } catch (err) {
    console.error("[ALERT POST]", err);
    return NextResponse.json({ error: "Failed to create alert" }, { status: 500 });
  }
}
