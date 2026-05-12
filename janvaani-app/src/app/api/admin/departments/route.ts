import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { emitter } from "@/lib/realtime";

// GET all departments
export async function GET() {
  try {
    const departments = await prisma.department.findMany({
      include: {
        _count: { select: { officers: true, complaints: true } },
        officers: {
          include: { user: { select: { fullName: true } } },
        },
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json({ success: true, departments });
  } catch (err) {
    console.error("[DEPT GET]", err);
    return NextResponse.json({ error: "Failed to fetch departments" }, { status: 500 });
  }
}

// POST create department
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, code, description, slaHours } = body;

    if (!name || !code) {
      return NextResponse.json({ error: "Name and code are required" }, { status: 400 });
    }

    const dept = await prisma.department.create({
      data: {
        name,
        code: code.toUpperCase(),
        description: description || "",
        slaHours: slaHours || 48,
      },
    });

    emitter.emit("department:update", { action: "created", department: dept });
    return NextResponse.json({ success: true, department: dept }, { status: 201 });
  } catch (err: any) {
    if (err?.code === "P2002") {
      return NextResponse.json({ error: "Department name or code already exists" }, { status: 409 });
    }
    console.error("[DEPT POST]", err);
    return NextResponse.json({ error: "Failed to create department" }, { status: 500 });
  }
}
