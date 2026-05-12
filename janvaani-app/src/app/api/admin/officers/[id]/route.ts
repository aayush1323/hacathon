import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { emitter } from "@/lib/realtime";

// PUT update officer
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { departmentId, designation, availability } = body;

    const officer = await prisma.officer.update({
      where: { id },
      data: {
        ...(departmentId && { departmentId }),
        ...(designation && { designation }),
        ...(availability && { availability }),
      },
      include: {
        user: { select: { fullName: true } },
        department: { select: { name: true } },
      },
    });

    emitter.emit("officer:status", { action: "updated", officer });
    return NextResponse.json({ success: true, officer });
  } catch (err) {
    console.error("[OFFICER PUT]", err);
    return NextResponse.json({ error: "Failed to update officer" }, { status: 500 });
  }
}

// DELETE officer record (user remains, role stays)
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await prisma.officer.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[OFFICER DELETE]", err);
    return NextResponse.json({ error: "Failed to delete officer" }, { status: 500 });
  }
}
