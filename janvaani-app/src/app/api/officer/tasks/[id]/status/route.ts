import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAccessToken } from "@/lib/auth";
import { emitter } from "@/lib/realtime";

// PUT /api/officer/tasks/[id]/status — Officer updates task status
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const token = request.cookies.get("jv_access_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const payload = await verifyAccessToken(token);
    if (!payload) return NextResponse.json({ error: "Invalid token" }, { status: 401 });

    const { id } = await params;
    const body = await request.json();
    const { status, note, resolutionProof } = body;

    const old = await prisma.complaint.findUnique({ where: { id } });
    if (!old) return NextResponse.json({ error: "Task not found" }, { status: 404 });

    // Ensure officer is assigned to this task
    if (old.officerId !== payload.userId) {
      return NextResponse.json({ error: "You are not assigned to this task" }, { status: 403 });
    }

    const updateData: any = {};
    if (status) updateData.status = status;
    if (resolutionProof) updateData.resolutionProof = resolutionProof;

    const complaint = await prisma.complaint.update({
      where: { id },
      data: updateData,
    });

    // Log update
    await prisma.taskUpdate.create({
      data: {
        complaintId: id,
        userId: payload.userId,
        action: status ? "status_change" : resolutionProof ? "proof_upload" : "note",
        oldValue: old.status,
        newValue: status || null,
        note: note || null,
        attachmentUrl: resolutionProof || null,
      },
    });

    // Update officer workload
    if (status === "Resolved") {
      const officer = await prisma.officer.findUnique({ where: { userId: payload.userId } });
      if (officer && officer.workload > 0) {
        await prisma.officer.update({
          where: { userId: payload.userId },
          data: { workload: officer.workload - 1 },
        });
      }
    }

    emitter.emit("task:update", {
      id: complaint.id,
      trackingId: complaint.trackingId,
      status: complaint.status,
      updatedBy: payload.name,
      action: status ? "status_change" : "note",
    });

    return NextResponse.json({ success: true, complaint });
  } catch (err) {
    console.error("[OFFICER TASK STATUS]", err);
    return NextResponse.json({ error: "Failed to update task" }, { status: 500 });
  }
}
