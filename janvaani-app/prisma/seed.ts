import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";
import "dotenv/config";

const adapter = new PrismaBetterSqlite3({
  url: process.env["DATABASE_URL"] || "file:./dev.db",
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Seeding JANVAANI database...");

  const BCRYPT_ROUNDS = 12;

  // ─── Create Demo Users ───
  const citizenHash  = await bcrypt.hash("Citizen@123", BCRYPT_ROUNDS);
  const adminHash    = await bcrypt.hash("Admin@123", BCRYPT_ROUNDS);
  const officerHash  = await bcrypt.hash("Officer@123", BCRYPT_ROUNDS);
  const officer2Hash = await bcrypt.hash("Officer@123", BCRYPT_ROUNDS);

  const citizen = await prisma.user.upsert({
    where: { email: "citizen@janvaani.gov.in" },
    update: {},
    create: {
      fullName: "Arjun Patel",
      email: "citizen@janvaani.gov.in",
      phone: "9876543210",
      passwordHash: citizenHash,
      role: "citizen",
      avatar: "👤",
      ward: "Ward 7",
      city: "Pune",
      state: "Maharashtra",
      points: 1250,
      badge: "Silver Citizen",
      preferredLanguage: "English",
      emailVerified: true,
      phoneVerified: true,
    },
  });
  console.log("  ✅ Citizen user created:", citizen.email);

  const admin = await prisma.user.upsert({
    where: { email: "admin@janvaani.gov.in" },
    update: {},
    create: {
      fullName: "Dr. Meera Sharma",
      email: "admin@janvaani.gov.in",
      phone: "9876543211",
      passwordHash: adminHash,
      role: "admin",
      avatar: "🛡️",
      ward: "HQ",
      city: "Pune",
      state: "Maharashtra",
      points: 0,
      badge: "Administrator",
      preferredLanguage: "English",
      emailVerified: true,
      phoneVerified: true,
    },
  });
  console.log("  ✅ Admin user created:", admin.email);

  const officerUser = await prisma.user.upsert({
    where: { email: "officer@janvaani.gov.in" },
    update: {},
    create: {
      fullName: "Rajesh Kumar",
      email: "officer@janvaani.gov.in",
      phone: "9876543212",
      passwordHash: officerHash,
      role: "officer",
      avatar: "👮",
      ward: "Ward 12",
      city: "Pune",
      state: "Maharashtra",
      points: 0,
      badge: "Field Officer",
      preferredLanguage: "English",
      emailVerified: true,
      phoneVerified: true,
    },
  });
  console.log("  ✅ Officer user created:", officerUser.email);

  const officerUser2 = await prisma.user.upsert({
    where: { email: "officer2@janvaani.gov.in" },
    update: {},
    create: {
      fullName: "Priya Deshmukh",
      email: "officer2@janvaani.gov.in",
      phone: "9876543213",
      passwordHash: officer2Hash,
      role: "officer",
      avatar: "👮‍♀️",
      ward: "Ward 7",
      city: "Pune",
      state: "Maharashtra",
      points: 0,
      badge: "Senior Officer",
      preferredLanguage: "English",
      emailVerified: true,
      phoneVerified: true,
    },
  });
  console.log("  ✅ Officer 2 created:", officerUser2.email);

  // ─── Create Departments ───
  const depts = [
    { name: "Municipal Infrastructure", code: "INFRA", description: "Roads, bridges, drainage, street lights", slaHours: 48 },
    { name: "Water Supply",             code: "WATER", description: "Water pipelines, tanks, quality, distribution", slaHours: 24 },
    { name: "Sanitation",               code: "SANI",  description: "Garbage, sewage, public toilets, waste management", slaHours: 36 },
    { name: "Electricity",              code: "ELEC",  description: "Power supply, street lights, electrical hazards", slaHours: 12 },
    { name: "Health Services",           code: "HLTH",  description: "Hospitals, dispensaries, disease control", slaHours: 24 },
    { name: "Environment",              code: "ENV",   description: "Air quality, tree cutting, noise pollution", slaHours: 72 },
  ];

  const createdDepts: any[] = [];
  for (const d of depts) {
    const dept = await prisma.department.upsert({
      where: { name: d.name },
      update: {},
      create: d,
    });
    createdDepts.push(dept);
  }
  console.log(`  ✅ ${createdDepts.length} departments created`);

  // ─── Create Officer Records ───
  await prisma.officer.upsert({
    where: { userId: officerUser.id },
    update: {},
    create: {
      userId: officerUser.id,
      departmentId: createdDepts[0].id,
      designation: "Ward Engineer",
      availability: "online",
      workload: 5,
      resolutionRate: 87.5,
      avgResponseTime: 18,
    },
  });

  await prisma.officer.upsert({
    where: { userId: officerUser2.id },
    update: {},
    create: {
      userId: officerUser2.id,
      departmentId: createdDepts[2].id,
      designation: "Sanitation Inspector",
      availability: "online",
      workload: 3,
      resolutionRate: 92.0,
      avgResponseTime: 12,
    },
  });
  console.log("  ✅ Officer profiles linked to departments");

  // ─── Create Sample Complaints ───
  const complaints = [
    { title: "Massive pothole on MG Road near Sector 5", description: "A 3-foot wide pothole has formed after recent rains. Two-wheelers are at risk.", category: "Infrastructure", urgency: "Critical", status: "Pending", ward: "Ward 7", address: "MG Road, Sector 5, Pune", aiPriority: 9.2, aiSentiment: "Frustrated", aiConfidence: 0.94, citizenId: citizen.id, departmentId: createdDepts[0].id, slaDeadline: new Date(Date.now() + 48 * 60 * 60 * 1000) },
    { title: "Sewage overflow blocking residential road", description: "Sewage has been overflowing for 3 days. The smell is unbearable and it's a health hazard.", category: "Sanitation", urgency: "Critical", status: "Assigned", ward: "Ward 12", address: "Kothrud, Lane 4, Pune", aiPriority: 9.5, aiSentiment: "Angry", aiConfidence: 0.97, citizenId: citizen.id, officerId: officerUser.id, departmentId: createdDepts[2].id, slaDeadline: new Date(Date.now() + 36 * 60 * 60 * 1000) },
    { title: "Water supply disrupted since 2 days", description: "No water supply in the entire colony. We are buying tanker water at high cost.", category: "Water", urgency: "High", status: "In Progress", ward: "Ward 14", address: "Baner Road, Pune", aiPriority: 8.1, aiSentiment: "Frustrated", aiConfidence: 0.91, citizenId: citizen.id, officerId: officerUser.id, departmentId: createdDepts[1].id, slaDeadline: new Date(Date.now() + 24 * 60 * 60 * 1000) },
    { title: "Broken street light near school zone", description: "Street light at the intersection near DAV school is broken, creating safety issues at night.", category: "Electricity", urgency: "High", status: "Pending", ward: "Ward 3", address: "DAV School Road, Pune", aiPriority: 7.8, aiSentiment: "Concerned", aiConfidence: 0.88, citizenId: citizen.id, departmentId: createdDepts[3].id, slaDeadline: new Date(Date.now() + 12 * 60 * 60 * 1000) },
    { title: "Garbage not collected for a week", description: "The municipal garbage truck hasn't come for 7 days. Garbage is piling up and stray dogs are creating a mess.", category: "Sanitation", urgency: "Medium", status: "Assigned", ward: "Ward 7", address: "Shivaji Nagar, Pune", aiPriority: 6.5, aiSentiment: "Frustrated", aiConfidence: 0.85, citizenId: citizen.id, officerId: officerUser2.id, departmentId: createdDepts[2].id, slaDeadline: new Date(Date.now() + 36 * 60 * 60 * 1000) },
    { title: "Illegal tree cutting in residential area", description: "Someone is cutting down neem trees in our colony without any permission.", category: "Environment", urgency: "Medium", status: "In Progress", ward: "Ward 9", address: "Koregaon Park, Pune", aiPriority: 6.0, aiSentiment: "Concerned", aiConfidence: 0.82, citizenId: citizen.id, officerId: officerUser.id, departmentId: createdDepts[5].id, slaDeadline: new Date(Date.now() + 72 * 60 * 60 * 1000) },
    { title: "Stray dogs menace near children's park", description: "A pack of aggressive stray dogs near the municipal park is scaring children and elderly.", category: "Public Safety", urgency: "High", status: "Pending", ward: "Ward 5", address: "Municipal Garden, Pune", aiPriority: 7.2, aiSentiment: "Scared", aiConfidence: 0.86, citizenId: citizen.id, departmentId: createdDepts[4].id, slaDeadline: new Date(Date.now() + 24 * 60 * 60 * 1000) },
    { title: "Footpath encroachment by vendors", description: "Street vendors have completely blocked the footpath near bus stop. Pedestrians forced to walk on road.", category: "Infrastructure", urgency: "Low", status: "Resolved", ward: "Ward 7", address: "FC Road, Pune", aiPriority: 4.2, aiSentiment: "Mildly Annoyed", aiConfidence: 0.79, citizenId: citizen.id, officerId: officerUser.id, departmentId: createdDepts[0].id, slaDeadline: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    { title: "Noise pollution from construction site", description: "Construction work going on at night (past 10 PM) violating noise regulations.", category: "Environment", urgency: "Medium", status: "Assigned", ward: "Ward 11", address: "Hinjewadi Phase 2, Pune", aiPriority: 5.8, aiSentiment: "Irritated", aiConfidence: 0.83, citizenId: citizen.id, officerId: officerUser2.id, departmentId: createdDepts[5].id, slaDeadline: new Date(Date.now() + 72 * 60 * 60 * 1000) },
    { title: "Mosquito breeding in stagnant water", description: "Large pool of stagnant water behind our building complex is a breeding ground for mosquitoes. Dengue risk.", category: "Health", urgency: "High", status: "Pending", ward: "Ward 14", address: "Wakad, Pune", aiPriority: 8.0, aiSentiment: "Worried", aiConfidence: 0.9, citizenId: citizen.id, departmentId: createdDepts[4].id, slaDeadline: new Date(Date.now() + 24 * 60 * 60 * 1000) },
  ];

  let complaintCount = 0;
  for (const c of complaints) {
    const trackingId = `JV-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
    await prisma.complaint.create({
      data: { ...c, trackingId },
    });
    complaintCount++;
  }
  console.log(`  ✅ ${complaintCount} sample complaints created`);

  // ─── Create Sample Alerts ───
  const alerts = [
    { title: "Heavy Rain Warning", message: "IMD issued heavy rain alert for next 48 hours. Waterlogging expected in low-lying areas.", severity: "Critical", zone: "All", active: true, createdBy: admin.id },
    { title: "Water Supply Disruption", message: "Scheduled maintenance on main pipeline. Water supply will be interrupted in Ward 12-14.", severity: "Warning", zone: "Ward 12-14", active: true, createdBy: admin.id },
    { title: "Road Closure Notice", message: "MG Road will be closed for repair work from 10 PM to 6 AM for next 3 days.", severity: "Info", zone: "Ward 7", active: true, createdBy: admin.id },
  ];

  for (const a of alerts) {
    await prisma.alert.create({ data: a });
  }
  console.log(`  ✅ ${alerts.length} alerts created`);

  console.log("\n🎉 Database seeded successfully!");
  console.log("\n📋 Demo Credentials:");
  console.log("   Citizen:  citizen@janvaani.gov.in / Citizen@123");
  console.log("   Admin:    admin@janvaani.gov.in / Admin@123");
  console.log("   Officer:  officer@janvaani.gov.in / Officer@123");
  console.log("   Officer2: officer2@janvaani.gov.in / Officer@123");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
