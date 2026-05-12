import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAccessToken } from "@/lib/auth";
import { emitter } from "@/lib/realtime";
import crypto from "crypto";

// Generate a unique tracking ID: JV-XXXXXXXX
function generateTrackingId(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let id = "JV-";
  for (let i = 0; i < 8; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return id;
}

// Simulated AI Model Analysis (replaces external API call for demo)
async function analyzeComplaintAI(title: string, description: string) {
  const text = `${title} ${description}`.toLowerCase();
  
  let predictedDeptCode = "INFRA";
  let confidence = 0.65;
  let sentiment = "Neutral";
  
  if (text.includes("garbage") || text.includes("waste") || text.includes("smell") || text.includes("sanitation")) {
    predictedDeptCode = "SANI"; confidence = 0.92; sentiment = "Frustrated";
  } else if (text.includes("water") || text.includes("leak") || text.includes("supply") || text.includes("pipe") || text.includes("drain")) {
    predictedDeptCode = "WATER"; confidence = 0.89; sentiment = "Concerned";
  } else if (text.includes("light") || text.includes("electricity") || text.includes("power") || text.includes("wire")) {
    predictedDeptCode = "ELEC"; confidence = 0.95; sentiment = "Concerned";
  } else if (text.includes("hospital") || text.includes("health") || text.includes("disease") || text.includes("mosquito") || text.includes("dog")) {
    predictedDeptCode = "HLTH"; confidence = 0.88; sentiment = "Worried";
  } else if (text.includes("road") || text.includes("pothole") || text.includes("bridge") || text.includes("footpath") || text.includes("sinkhole")) {
    predictedDeptCode = "INFRA"; confidence = 0.94; sentiment = "Frustrated";
  } else if (text.includes("tree") || text.includes("noise") || text.includes("pollution") || text.includes("environment")) {
    predictedDeptCode = "ENV"; confidence = 0.85; sentiment = "Annoyed";
  }
  
  let priority = 5.0;
  if (text.includes("emergency") || text.includes("accident") || text.includes("blood") || text.includes("hazard") || text.includes("sinkhole")) priority += 4.0;
  if (text.includes("child") || text.includes("school") || text.includes("elderly")) priority += 2.0;
  
  // Simulate AI latency
  await new Promise(r => setTimeout(r, 600));
  
  return { deptCode: predictedDeptCode, confidence, sentiment, priority: Math.min(priority, 10.0) };
}

// POST /api/complaints — citizen submits a complaint
export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("jv_access_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const payload = await verifyAccessToken(token);
    if (!payload) return NextResponse.json({ error: "Invalid token" }, { status: 401 });

    const body = await request.json();
    const { title, description, category, urgency, ward, address, latitude, longitude } = body;

    if (!title || !description || !category) {
      return NextResponse.json({ error: "title, description, and category are required." }, { status: 400 });
    }

    // 1. AI Analysis to detect department
    const aiAnalysis = await analyzeComplaintAI(title, description);
    
    let department = await prisma.department.findFirst({ where: { code: aiAnalysis.deptCode } });
    if (!department) {
      // fallback
      department = await prisma.department.findFirst({ where: { name: "Municipal Infrastructure" } });
    }

    // 2. Auto-assign nearest/best officer from that department
    let assignedOfficerId = null;
    let initialStatus = "Pending";
    let assignedOfficerName = null;

    if (department) {
      const bestOfficer = await prisma.officer.findFirst({
        where: { departmentId: department.id },
        orderBy: { workload: 'asc' }, // Assign to officer with lowest workload
        include: { user: true }
      });

      if (bestOfficer) {
        assignedOfficerId = bestOfficer.userId;
        assignedOfficerName = bestOfficer.user.fullName;
        initialStatus = "Assigned";
        
        // Increase workload slightly
        await prisma.officer.update({
          where: { id: bestOfficer.id },
          data: { workload: { increment: 1 } }
        });
      }
    }

    // Generate unique tracking ID (retry if collision)
    let trackingId = "";
    for (let attempt = 0; attempt < 5; attempt++) {
      const candidate = generateTrackingId();
      const existing = await prisma.complaint.findUnique({ where: { trackingId: candidate } });
      if (!existing) { trackingId = candidate; break; }
    }
    if (!trackingId) {
      trackingId = `JV-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    }

    const citizen = await prisma.user.findUnique({ where: { id: payload.userId } });
    const citizenWard = ward || citizen?.ward || "General Ward";

    // SLA: default 48h from now
    const slaDeadline = new Date(Date.now() + 48 * 60 * 60 * 1000);

    const complaint = await prisma.complaint.create({
      data: {
        trackingId,
        title: title.trim(),
        description: description.trim(),
        category,
        urgency: urgency || "Medium",
        status: initialStatus,
        ward: citizenWard,
        address: address || null,
        latitude: latitude ? parseFloat(latitude) : null,
        longitude: longitude ? parseFloat(longitude) : null,
        citizenId: payload.userId,
        departmentId: department?.id || null,
        officerId: assignedOfficerId,
        slaDeadline,
        aiPriority: aiAnalysis.priority,
        aiConfidence: aiAnalysis.confidence,
        aiSentiment: aiAnalysis.sentiment,
      },
      include: {
        citizen: { select: { fullName: true, phone: true } },
        department: { select: { name: true } },
      },
    });

    // Create initial task update log
    await prisma.taskUpdate.create({
      data: {
        complaintId: complaint.id,
        userId: payload.userId,
        action: "status_change",
        oldValue: null,
        newValue: "Pending",
        note: "Complaint submitted by citizen.",
      },
    });

    // Notify admin via SSE
    emitter.emit("complaint:new", {
      id: complaint.id,
      trackingId: complaint.trackingId,
      title: complaint.title,
      category: complaint.category,
      urgency: complaint.urgency,
      status: complaint.status,
      ward: complaint.ward,
      citizen: complaint.citizen?.fullName,
      department: complaint.department?.name,
      officer: assignedOfficerName,
      aiConfidence: aiAnalysis.confidence,
      createdAt: complaint.createdAt,
    });

    if (assignedOfficerId) {
      // Also notify the officer
      emitter.emit("task:update", {
        complaintId: complaint.id,
        officerId: assignedOfficerId,
        status: initialStatus
      });
    }

    return NextResponse.json({ success: true, complaint, trackingId: complaint.trackingId }, { status: 201 });
  } catch (err) {
    console.error("[COMPLAINTS POST]", err);
    return NextResponse.json({ error: "Failed to submit complaint." }, { status: 500 });
  }
}

// GET /api/complaints — list citizen's own complaints
export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("jv_access_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const payload = await verifyAccessToken(token);
    if (!payload) return NextResponse.json({ error: "Invalid token" }, { status: 401 });

    const complaints = await prisma.complaint.findMany({
      where: { citizenId: payload.userId },
      orderBy: { createdAt: "desc" },
      include: {
        department: { select: { name: true } },
        officer: { select: { fullName: true } },
      },
    });

    return NextResponse.json({ success: true, complaints });
  } catch (err) {
    console.error("[COMPLAINTS GET]", err);
    return NextResponse.json({ error: "Failed to fetch complaints." }, { status: 500 });
  }
}
