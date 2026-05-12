import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { emitter } from "@/lib/realtime";

// PUT update department
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, code, description, slaHours } = body;

    const dept = await prisma.department.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(code && { code: code.toUpperCase() }),
        ...(description !== undefined && { description }),
        ...(slaHours && { slaHours }),
      },
    });

    emitter.emit("department:update", { action: "updated", department: dept });
    return NextResponse.json({ success: true, department: dept });
  } catch (err) {
    console.error("[DEPT PUT]", err);
    return NextResponse.json({ error: "Failed to update department" }, { status: 500 });
  }
}

// DELETE department
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;

    // Check if department has officers or complaints
    const dept = await prisma.department.findUnique({
      where: { id },
      include: { _count: { select: { officers: true, complaints: true } } },
    });

    if (!dept) return NextResponse.json({ error: "Department not found" }, { status: 404 });
    if (dept._count.officers > 0) {
      return NextResponse.json({ error: "Cannot delete department with assigned officers. Reassign them first." }, { status: 400 });
    }

    await prisma.department.delete({ where: { id } });

    emitter.emit("department:update", { action: "deleted", departmentId: id });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[DEPT DELETE]", err);
    return NextResponse.json({ error: "Failed to delete department" }, { status: 500 });
  }
}
