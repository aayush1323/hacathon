import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAccessToken } from "@/lib/auth";
import { emitter } from "@/lib/realtime";

// PUT /api/sos/[id]/status — Update SOS status
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const token = request.cookies.get("jv_access_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const payload = await verifyAccessToken(token);
    if (!payload) return NextResponse.json({ error: "Invalid token" }, { status: 401 });

    const { id } = await params;
    const body = await request.json();
    const { status, assignedOfficerId, departmentId } = body;

    const updateData: any = {};
    if (status) updateData.status = status;
    if (assignedOfficerId) updateData.assignedOfficerId = assignedOfficerId;
    if (departmentId) updateData.departmentId = departmentId;
    if (status === "resolved") updateData.resolvedAt = new Date();

    const sos = await prisma.sosAlert.update({
      where: { id },
      data: updateData,
      include: {
        citizen: { select: { fullName: true, phone: true, ward: true } },
        assignedOfficer: { select: { fullName: true } },
      },
    });

    emitter.emit("sos:update", {
      id: sos.id,
      status: sos.status,
      assignedOfficer: sos.assignedOfficer?.fullName,
      updatedBy: payload.name,
    });

    return NextResponse.json({ success: true, sos });
  } catch (err) {
    console.error("[SOS STATUS]", err);
    return NextResponse.json({ error: "Failed to update SOS" }, { status: 500 });
  }
}
