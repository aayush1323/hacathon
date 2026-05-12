import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/complaints/track/:trackingId — fetch complaint by tracking ID (public)
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ trackingId: string }> }
) {
  try {
    const { trackingId } = await params;

    const complaint = await prisma.complaint.findUnique({
      where: { trackingId: trackingId.toUpperCase() },
      include: {
        citizen: { select: { fullName: true, ward: true } },
        officer: { select: { fullName: true, phone: true } },
        department: { select: { name: true, slaHours: true } },
        taskUpdates: {
          include: { user: { select: { fullName: true, role: true } } },
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!complaint) {
      return NextResponse.json({ error: "Complaint not found. Check your tracking ID." }, { status: 404 });
    }

    return NextResponse.json({ success: true, complaint });
  } catch (err) {
    console.error("[COMPLAINT TRACK]", err);
    return NextResponse.json({ error: "Failed to fetch complaint." }, { status: 500 });
  }
}
