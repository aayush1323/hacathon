import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const total = await prisma.complaint.count();
    const resolved = await prisma.complaint.count({ where: { status: "Resolved" } });
    
    // Group by category
    const categories = await prisma.complaint.groupBy({
      by: ['category'],
      _count: { category: true }
    });

    const categoryData = categories.map(c => ({
      name: c.category,
      value: c._count.category
    }));

    // Group by ward
    const wards = await prisma.complaint.groupBy({
      by: ['ward'],
      _count: { ward: true }
    });

    const wardData = wards.map(w => ({
      name: w.ward,
      value: w._count.ward
    }));

    return NextResponse.json({
      success: true,
      resolutionRate: total > 0 ? (resolved / total) * 100 : 0,
      total,
      categoryData,
      wardData
    });
  } catch (err) {
    return NextResponse.json({ error: "Analytics failed" }, { status: 500 });
  }
}
