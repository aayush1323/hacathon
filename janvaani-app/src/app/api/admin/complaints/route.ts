import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || "all";
    const ward = searchParams.get("ward") || "all";
    
    const where: any = {};
    if (status !== "all") where.status = status;
    if (ward !== "all") where.ward = ward;

    const complaints = await prisma.complaint.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        citizen: { select: { fullName: true, phone: true } },
        officer: { select: { fullName: true } },
        department: { select: { name: true } }
      }
    });

    return NextResponse.json({ success: true, complaints });
  } catch (err) {
    console.error("[ADMIN COMPLAINTS GET]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
