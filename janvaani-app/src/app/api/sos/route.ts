import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAccessToken } from "@/lib/auth";
import { emitter } from "@/lib/realtime";

// POST /api/sos — Create new SOS alert
export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("jv_access_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const payload = await verifyAccessToken(token);
    if (!payload) return NextResponse.json({ error: "Invalid token" }, { status: 401 });

    const body = await request.json();
    const { emergencyType, description, latitude, longitude, address } = body;

    if (!emergencyType) {
      return NextResponse.json({ error: "Emergency type is required" }, { status: 400 });
    }

    const sos = await prisma.sosAlert.create({
      data: {
        citizenId: payload.userId,
        emergencyType,
        description: description || "",
        latitude: latitude ?? null,
        longitude: longitude ?? null,
        address: address || "",
        status: "active",
      },
      include: {
        citizen: { select: { fullName: true, phone: true, ward: true } },
      },
    });

    // Broadcast to all connected admin/officer dashboards
    emitter.emit("sos:new", {
      id: sos.id,
      citizenName: sos.citizen.fullName,
      citizenPhone: sos.citizen.phone,
      ward: sos.citizen.ward,
      emergencyType: sos.emergencyType,
      description: sos.description,
      latitude: sos.latitude,
      longitude: sos.longitude,
      address: sos.address,
      status: sos.status,
      createdAt: sos.createdAt.toISOString(),
    });

    return NextResponse.json({
      success: true,
      sosId: sos.id,
      trackingId: `SOS-${sos.id.slice(0, 8).toUpperCase()}`,
      message: "Emergency alert sent. Authorities have been notified.",
    });
  } catch (err) {
    console.error("[SOS POST]", err);
    return NextResponse.json({ error: "Failed to send SOS" }, { status: 500 });
  }
}

// GET /api/sos — List SOS alerts (active by default)
export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("jv_access_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || "active";

    const where: any = {};
    if (status !== "all") where.status = status;

    const alerts = await prisma.sosAlert.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        citizen: { select: { fullName: true, phone: true, ward: true } },
        assignedOfficer: { select: { fullName: true, phone: true } },
        department: { select: { name: true } },
      },
    });

    return NextResponse.json({ success: true, alerts });
  } catch (err) {
    console.error("[SOS GET]", err);
    return NextResponse.json({ error: "Failed to fetch SOS alerts" }, { status: 500 });
  }
}
