/**
 * JANVAANI 2.0 — Production-grade In-Memory Store
 * 
 * Replace with PostgreSQL (Prisma) in production.
 * This module provides the same interface so switching is trivial.
 */

import bcrypt from "bcryptjs";
import crypto from "crypto";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface DBUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: "citizen" | "officer" | "admin" | "superadmin";
  avatar: string;
  preferredLanguage: string;
  ward: string;
  city: string;
  state: string;
  latitude: number | null;
  longitude: number | null;
  address: string;
  points: number;
  badge: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  createdAt: string;
}

export interface OTPRecord {
  id: string;
  phone: string;
  otpHash: string;
  expiresAt: number;   // epoch ms
  attempts: number;
  verified: boolean;
  createdAt: number;
}

export interface SessionRecord {
  id: string;
  userId: string;
  refreshTokenHash: string;
  expiresAt: number;
  createdAt: number;
}

// ─── In-memory tables (singleton across hot-reloads in dev) ──────────────────

const g = global as typeof globalThis & {
  __jv_users?: Map<string, DBUser>;
  __jv_otps?: Map<string, OTPRecord>;
  __jv_sessions?: Map<string, SessionRecord>;
};

if (!g.__jv_users) {
  g.__jv_users = new Map<string, DBUser>();

  // Seed demo users with REAL bcrypt hashes
  const seedUsers: Omit<DBUser, "passwordHash">[] = [
    {
      id: "usr_citizen_001", fullName: "Rahul Sharma", email: "citizen@janvaani.gov.in",
      phone: "9876543210", role: "citizen", avatar: "", preferredLanguage: "English",
      ward: "Ward 14", city: "Pune", state: "Maharashtra",
      latitude: 18.5204, longitude: 73.8567, address: "Sector 5, MG Road, Pune",
      points: 1240, badge: "Silver", emailVerified: true, phoneVerified: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: "usr_admin_001", fullName: "District Commissioner", email: "admin@janvaani.gov.in",
      phone: "9123456789", role: "admin", avatar: "", preferredLanguage: "English",
      ward: "PMC", city: "Pune", state: "Maharashtra",
      latitude: 18.5204, longitude: 73.8567, address: "PMC Headquarters, Pune",
      points: 0, badge: "Admin", emailVerified: true, phoneVerified: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: "usr_officer_001", fullName: "Mr. Ajay Patil", email: "officer@janvaani.gov.in",
      phone: "9001234567", role: "officer", avatar: "", preferredLanguage: "English",
      ward: "Ward 14", city: "Pune", state: "Maharashtra",
      latitude: 18.5204, longitude: 73.8567, address: "Ward 14 Office, Pune",
      points: 0, badge: "Officer", emailVerified: true, phoneVerified: true,
      createdAt: new Date().toISOString(),
    },
  ];

  const PASSWORDS: Record<string, string> = {
    "usr_citizen_001": "Citizen@123",
    "usr_admin_001":   "Admin@123",
    "usr_officer_001": "Officer@123",
  };

  // Synchronously create hashes for seeded users
  for (const u of seedUsers) {
    const hash = bcrypt.hashSync(PASSWORDS[u.id], 10);
    g.__jv_users.set(u.id, { ...u, passwordHash: hash });
  }
}

if (!g.__jv_otps)     g.__jv_otps     = new Map<string, OTPRecord>();
if (!g.__jv_sessions) g.__jv_sessions = new Map<string, SessionRecord>();

export const Users    = g.__jv_users!;
export const OTPs     = g.__jv_otps!;
export const Sessions = g.__jv_sessions!;

// ─── Helper: find user ────────────────────────────────────────────────────────

export function findUserByEmail(email: string) {
  return [...Users.values()].find(u => u.email === email.toLowerCase());
}

export function findUserByPhone(phone: string) {
  return [...Users.values()].find(u => u.phone === phone.replace(/\D/g, "").slice(-10));
}

export function findUserById(id: string) {
  return Users.get(id);
}

// ─── OTP helpers ─────────────────────────────────────────────────────────────

const OTP_TTL_MS   = 5 * 60 * 1000;   // 5 minutes
const OTP_MAX_ATTEMPTS = 3;

/** Generate a 6-digit OTP, hash it, store it, return the plain OTP */
export async function createOTP(phone: string): Promise<string> {
  const normalized = phone.replace(/\D/g, "").slice(-10);

  // Throttle: max 1 OTP per 60 seconds
  const existing = [...OTPs.values()].find(
    o => o.phone === normalized && Date.now() - o.createdAt < 60_000
  );
  if (existing) throw new Error("RATE_LIMITED");

  const otp      = Math.floor(100000 + Math.random() * 900000).toString();
  const otpHash  = await bcrypt.hash(otp, 10);
  const id       = crypto.randomUUID();

  OTPs.set(id, {
    id, phone: normalized, otpHash,
    expiresAt: Date.now() + OTP_TTL_MS,
    attempts: 0, verified: false, createdAt: Date.now(),
  });

  return otp; // In production: send via Twilio
}

/** Verify a submitted OTP. Returns the OTP record key on success. */
export async function verifyOTP(phone: string, otp: string): Promise<boolean> {
  const normalized = phone.replace(/\D/g, "").slice(-10);

  // Find most recent unverified OTP for this phone
  const record = [...OTPs.values()]
    .filter(o => o.phone === normalized && !o.verified)
    .sort((a, b) => b.createdAt - a.createdAt)[0];

  if (!record)                         throw new Error("OTP_NOT_FOUND");
  if (Date.now() > record.expiresAt)   { OTPs.delete(record.id); throw new Error("OTP_EXPIRED"); }
  if (record.attempts >= OTP_MAX_ATTEMPTS) { OTPs.delete(record.id); throw new Error("OTP_MAX_ATTEMPTS"); }

  record.attempts++;

  const match = await bcrypt.compare(otp, record.otpHash);
  if (!match) {
    OTPs.set(record.id, record);
    throw new Error("OTP_INVALID");
  }

  record.verified = true;
  OTPs.set(record.id, record);
  return true;
}

// ─── Session helpers ──────────────────────────────────────────────────────────

export async function createSession(userId: string, refreshToken: string): Promise<string> {
  const id   = crypto.randomUUID();
  const hash = await bcrypt.hash(refreshToken, 10);
  Sessions.set(id, {
    id, userId, refreshTokenHash: hash,
    expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
    createdAt: Date.now(),
  });
  return id;
}

export async function destroySession(sessionId: string): Promise<void> {
  Sessions.delete(sessionId);
}

export async function destroyAllUserSessions(userId: string): Promise<void> {
  for (const [id, s] of Sessions.entries()) {
    if (s.userId === userId) Sessions.delete(id);
  }
}
