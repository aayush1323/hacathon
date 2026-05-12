import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/complaints/:id — fetch a single complaint by DB id
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!complaint) return NextResponse.json({ error: "Complaint not found" }, { status: 404 });
    return NextResponse.json({ success: true, complaint });
  } catch (err) {
    console.error("[COMPLAINT GET BY ID]", err);
    return NextResponse.json({ error: "Failed to fetch complaint." }, { status: 500 });
  }
}
