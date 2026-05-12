import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAccessToken } from "@/lib/auth";

// GET /api/officer/tasks — Get tasks assigned to the logged-in officer
export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("jv_access_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const payload = await verifyAccessToken(token);
    if (!payload) return NextResponse.json({ error: "Invalid token" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || "all";

    const where: any = { officerId: payload.userId };
    if (status !== "all") where.status = status;

    const tasks = await prisma.complaint.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        citizen: { select: { fullName: true, phone: true, ward: true } },
        department: { select: { name: true, slaHours: true } },
        taskUpdates: {
          take: 3,
          orderBy: { createdAt: "desc" },
          include: { user: { select: { fullName: true } } },
        },
      },
    });

    // Also get officer profile
    const officer = await prisma.officer.findUnique({
      where: { userId: payload.userId },
      include: { department: { select: { name: true } } },
    });

    return NextResponse.json({ success: true, tasks, officer });
  } catch (err) {
    console.error("[OFFICER TASKS GET]", err);
    return NextResponse.json({ error: "Failed to fetch tasks" }, { status: 500 });
  }
}
