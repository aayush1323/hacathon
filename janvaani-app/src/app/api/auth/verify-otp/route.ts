import { NextRequest, NextResponse } from "next/server";
import { verifyOTP } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body  = await request.json();
    const phone = (body.phone || "").toString().replace(/\D/g, "").slice(-10);
    const otp   = (body.otp   || "").toString().trim();

    if (!phone || !otp) {
      return NextResponse.json({ error: "Phone and OTP are required." }, { status: 400 });
    }
    if (!/^\d{6}$/.test(otp)) {
      return NextResponse.json({ error: "OTP must be exactly 6 digits." }, { status: 400 });
    }

    try {
      await verifyOTP(phone, otp);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "UNKNOWN";
      const errorMap: Record<string, [string, number]> = {
        OTP_NOT_FOUND:    ["No OTP found for this number. Please request a new OTP.", 404],
        OTP_EXPIRED:      ["OTP has expired. Please request a new one.", 410],
        OTP_MAX_ATTEMPTS: ["Too many failed attempts. Please request a new OTP.", 429],
        OTP_INVALID:      ["Incorrect OTP. Please try again.", 400],
      };
      const [error, status] = errorMap[msg] || ["OTP verification failed.", 400];
      return NextResponse.json({ error }, { status });
    }

    return NextResponse.json({ success: true, message: "Phone number verified successfully." });
  } catch (err) {
    console.error("[VERIFY-OTP]", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
