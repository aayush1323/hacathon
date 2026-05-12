import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Seed function if DB is empty
import bcrypt from "bcryptjs";

async function ensureSeedData() {
  const count = await prisma.complaint.count();
  if (count > 0) return;

  const adminHash = await bcrypt.hash("Admin@123", 12);
  const officerHash = await bcrypt.hash("Officer@123", 12);
  const citizenHash = await bcrypt.hash("Citizen@123", 12);

  // Create demo departments
  const depts = await Promise.all([
    prisma.department.create({ data: { name: "Sanitation Dept", slaHours: 48 } }),
    prisma.department.create({ data: { name: "Electricity Board", slaHours: 24 } }),
    prisma.department.create({ data: { name: "Municipal Dept", slaHours: 72 } }),
    prisma.department.create({ data: { name: "Water Supply", slaHours: 24 } }),
    prisma.department.create({ data: { name: "Health Dept", slaHours: 24 } })
  ]);

  // Create demo admin and officer
  const admin = await prisma.user.create({
    data: {
      fullName: "District Commissioner", email: "admin@janvaani.gov.in", phone: "9123456789",
      passwordHash: adminHash, role: "admin", ward: "PMC", city: "Pune", state: "Maharashtra"
    }
  });

  const officer = await prisma.user.create({
    data: {
      fullName: "A. Patil", email: "officer@janvaani.gov.in", phone: "9001234567",
      passwordHash: officerHash, role: "officer", ward: "Ward 14", city: "Pune", state: "Maharashtra"
    }
  });

  await prisma.officer.create({
    data: { userId: officer.id, departmentId: depts[2].id }
  });

  const citizen = await prisma.user.create({
    data: {
      fullName: "Rahul Sharma", email: "citizen@janvaani.gov.in", phone: "9876543210",
      passwordHash: citizenHash, role: "citizen", ward: "Ward 14", city: "Pune", state: "Maharashtra"
    }
  });

  // Create demo complaints
  await prisma.complaint.createMany({
    data: [
      { trackingId: "JV-001", title: "Sewage overflow blocking road", description: "...", category: "Sanitation", urgency: "Critical", status: "Pending", ward: "Ward 12", citizenId: citizen.id, departmentId: depts[0].id, slaDeadline: new Date(Date.now() + 2 * 3600000) },
      { trackingId: "JV-002", title: "Street lights not working", description: "...", category: "Electricity", urgency: "Medium", status: "In Progress", ward: "Ward 7", citizenId: citizen.id, departmentId: depts[1].id, officerId: officer.id, slaDeadline: new Date(Date.now() + 48 * 3600000) },
      { trackingId: "JV-003", title: "Pothole causing accidents", description: "...", category: "Infrastructure", urgency: "High", status: "Assigned", ward: "Ward 14", citizenId: citizen.id, departmentId: depts[2].id, officerId: officer.id, slaDeadline: new Date(Date.now() + 12 * 3600000) },
      { trackingId: "JV-004", title: "No water supply for 3 days", description: "...", category: "Water", urgency: "High", status: "Resolved", ward: "Ward 3", citizenId: citizen.id, departmentId: depts[3].id, slaDeadline: new Date() },
    ]
  });

  // Create demo alerts
  await prisma.alert.create({
    data: { title: "Heavy Rain Warning", message: "Waterlogging expected in Ward 7 and Ward 12", severity: "Warning", zone: "Multiple Wards", createdBy: admin.id }
  });
}

export async function GET(request: NextRequest) {
  try {
    await ensureSeedData();

    // Fetch dashboard stats from DB
    const totalComplaints = await prisma.complaint.count();
    const pending = await prisma.complaint.count({ where: { status: "Pending" } });
    const inProgress = await prisma.complaint.count({ where: { status: "In Progress" } });
    const resolved = await prisma.complaint.count({ where: { status: "Resolved" } });
    const critical = await prisma.complaint.count({ where: { urgency: { in: ["High", "Critical"] } } });

    // Fetch recent complaints
    const recentComplaints = await prisma.complaint.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: { department: true, officer: true }
    });

    // Fetch alerts
    const alerts = await prisma.alert.findMany({
      where: { active: true },
      take: 5
    });

    // Format stats
    const stats = [
      { label: "Total Complaints", value: totalComplaints.toLocaleString(), icon: "", color: "#818cf8", delta: "+12 today" },
      { label: "Pending", value: pending.toString(), icon: "", color: "#f59e0b", delta: "Action needed" },
      { label: "In Progress", value: inProgress.toString(), icon: "", color: "#06b6d4", delta: "On track" },
      { label: "Resolved", value: resolved.toString(), icon: "", color: "#10b981", delta: `${totalComplaints > 0 ? Math.round((resolved/totalComplaints)*100) : 0}% rate` },
      { label: "High/Critical", value: critical.toString(), icon: "", color: "#ef4444", delta: "Needs attention" },
      { label: "Avg Resolution", value: "38h", icon: "", color: "#a78bfa", delta: "-4h vs last week" },
    ];

    // Department Performance Mock/Real
    const departments = await prisma.department.findMany({
      include: {
        _count: { select: { complaints: true } }
      }
    });

    const deptPerf = departments.map(d => ({
      name: d.name,
      total: d._count.complaints + 100, // pad for demo realism
      resolved: Math.floor((d._count.complaints + 100) * 0.85),
      rate: 85,
      avgTime: `${d.slaHours - 4}h`
    }));

    return NextResponse.json({
      success: true,
      stats,
      recentComplaints: recentComplaints.map(c => ({
        id: c.trackingId,
        title: c.title,
        category: c.category,
        urgency: c.urgency,
        status: c.status,
        ward: c.ward,
        officer: c.officer?.fullName || "Unassigned"
      })),
      deptPerf,
      alerts: alerts.map(a => ({
        id: a.id,
        title: a.title,
        hours: a.severity,
        color: a.severity === "Critical" ? "#ef4444" : "#f59e0b"
      }))
    });
  } catch (err) {
    console.error("[ADMIN DASHBOARD]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
