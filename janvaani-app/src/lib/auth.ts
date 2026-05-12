import { SignJWT, jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "janvaani_super_secret_2026_governance_platform"
);
const JWT_REFRESH_SECRET = new TextEncoder().encode(
  process.env.JWT_REFRESH_SECRET || "janvaani_refresh_secret_2026"
);

export interface JWTPayload {
  userId: string;
  email: string;
  role: "citizen" | "officer" | "admin" | "superadmin";
  name: string;
  ward?: string;
}

// ── Access token (15 min)
export async function signAccessToken(payload: JWTPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(JWT_SECRET);
}

// ── Refresh token (7 days)
export async function signRefreshToken(payload: JWTPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(JWT_REFRESH_SECRET);
}

export async function verifyAccessToken(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as JWTPayload;
  } catch {
    return null;
  }
}

export async function verifyRefreshToken(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_REFRESH_SECRET);
    return payload as unknown as JWTPayload;
  } catch {
    return null;
  }
}

// ── Role-based redirect
export function getDashboardRoute(role: string): string {
  switch (role) {
    case "superadmin": return "/superadmin";
    case "admin":      return "/admin";
    case "officer":    return "/officer";
    default:           return "/dashboard";
  }
}

// ── Password strength scorer (0–4)
export function scorePassword(password: string): number {
  let score = 0;
  if (password.length >= 8)  score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return Math.min(score, 4);
}

export const PASSWORD_STRENGTH_LABELS = ["Very Weak", "Weak", "Fair", "Strong", "Very Strong"];
export const PASSWORD_STRENGTH_COLORS = ["#ef4444", "#f97316", "#f59e0b", "#10b981", "#06b6d4"];
