import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { emitter } from "@/lib/realtime";

// GET all officers with details
export async function GET() {
  try {
    const officers = await prisma.officer.findMany({
      include: {
        user: { select: { id: true, fullName: true, email: true, phone: true, ward: true, avatar: true } },
        department: { select: { id: true, name: true, code: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, officers });
  } catch (err) {
    console.error("[OFFICER GET]", err);
    return NextResponse.json({ error: "Failed to fetch officers" }, { status: 500 });
  }
}

// POST — assign an existing user as officer to a department
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, departmentId, designation } = body;

    if (!userId || !departmentId) {
      return NextResponse.json({ error: "userId and departmentId are required" }, { status: 400 });
    }

    // Ensure user exists and is role=officer
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    // Update user role to officer if not already
    if (user.role !== "officer") {
      await prisma.user.update({ where: { id: userId }, data: { role: "officer" } });
    }

    // Check if officer record already exists
    const existing = await prisma.officer.findUnique({ where: { userId } });
    if (existing) {
      // Update department assignment
      const updated = await prisma.officer.update({
        where: { userId },
        data: { departmentId, designation: designation || existing.designation },
        include: {
          user: { select: { fullName: true, email: true } },
          department: { select: { name: true } },
        },
      });
      emitter.emit("officer:status", { action: "reassigned", officer: updated });
      return NextResponse.json({ success: true, officer: updated });
    }

    const officer = await prisma.officer.create({
      data: {
        userId,
        departmentId,
        designation: designation || "Field Officer",
      },
      include: {
        user: { select: { fullName: true, email: true } },
        department: { select: { name: true } },
      },
    });

    emitter.emit("officer:status", { action: "created", officer });
    return NextResponse.json({ success: true, officer }, { status: 201 });
  } catch (err) {
    console.error("[OFFICER POST]", err);
    return NextResponse.json({ error: "Failed to create officer" }, { status: 500 });
  }
}
