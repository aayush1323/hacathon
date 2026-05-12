import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAccessToken } from "@/lib/auth";
import { emitter } from "@/lib/realtime";

// PUT update complaint (assign officer, change status)
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const token = request.cookies.get("jv_access_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const payload = await verifyAccessToken(token);
    if (!payload) return NextResponse.json({ error: "Invalid token" }, { status: 401 });

    const { id } = await params;
    const body = await request.json();
    const { status, officerId, departmentId, internalNotes } = body;

    const oldComplaint = await prisma.complaint.findUnique({ where: { id } });
    if (!oldComplaint) return NextResponse.json({ error: "Complaint not found" }, { status: 404 });

    const updateData: any = {};
    if (status) updateData.status = status;
    if (officerId) updateData.officerId = officerId;
    if (departmentId) updateData.departmentId = departmentId;
    if (internalNotes !== undefined) updateData.internalNotes = internalNotes;

    // If assigning officer and status is Pending, auto-update to Assigned
    if (officerId && oldComplaint.status === "Pending") {
      updateData.status = "Assigned";
    }

    const complaint = await prisma.complaint.update({
      where: { id },
      data: updateData,
      include: {
        officer: { select: { fullName: true } },
        department: { select: { name: true } },
      },
    });

    // Log task update
    await prisma.taskUpdate.create({
      data: {
        complaintId: id,
        userId: payload.userId,
        action: status ? "status_change" : officerId ? "assignment" : "note",
        oldValue: status ? oldComplaint.status : null,
        newValue: status || null,
        note: internalNotes || (officerId ? `Assigned to ${complaint.officer?.fullName}` : null),
      },
    });

    emitter.emit("task:update", {
      id: complaint.id,
      trackingId: complaint.trackingId,
      status: complaint.status,
      officer: complaint.officer?.fullName,
      updatedBy: payload.name,
    });

    return NextResponse.json({ success: true, complaint });
  } catch (err) {
    console.error("[COMPLAINT PUT]", err);
    return NextResponse.json({ error: "Failed to update complaint" }, { status: 500 });
  }
}

// GET single complaint with history
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;

    const complaint = await prisma.complaint.findUnique({
      where: { id },
      include: {
        citizen: { select: { fullName: true, phone: true, email: true, ward: true } },
        officer: { select: { fullName: true, phone: true } },
        department: { select: { name: true, slaHours: true } },
        taskUpdates: {
          include: { user: { select: { fullName: true, role: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!complaint) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ success: true, complaint });
  } catch (err) {
    return NextResponse.json({ error: "Failed to fetch complaint" }, { status: 500 });
  }
}
