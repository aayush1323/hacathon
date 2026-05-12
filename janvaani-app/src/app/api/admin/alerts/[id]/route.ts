import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { emitter } from "@/lib/realtime";

// PUT update alert (toggle active, edit)
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();

    const alert = await prisma.alert.update({
      where: { id },
      data: {
        ...(body.title !== undefined && { title: body.title }),
        ...(body.message !== undefined && { message: body.message }),
        ...(body.severity !== undefined && { severity: body.severity }),
        ...(body.zone !== undefined && { zone: body.zone }),
        ...(body.active !== undefined && { active: body.active }),
      },
    });

    emitter.emit("alert:update", alert);
    return NextResponse.json({ success: true, alert });
  } catch (err) {
    return NextResponse.json({ error: "Failed to update alert" }, { status: 500 });
  }
}

// DELETE alert
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await prisma.alert.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: "Failed to delete alert" }, { status: 500 });
  }
}
