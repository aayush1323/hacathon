import { NextRequest, NextResponse } from "next/server";
import { createOTP } from "@/lib/db";

// Twilio integration (uncomment when credentials are ready)
// import twilio from "twilio";
// const twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

async function sendSMS(phone: string, otp: string): Promise<void> {
  const hasTwilio =
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_VERIFY_SERVICE_SID &&
    process.env.TWILIO_ACCOUNT_SID !== "your_twilio_account_sid_here";

  if (hasTwilio) {
    // Production: Twilio Verify
    // await twilioClient.verify.v2
    //   .services(process.env.TWILIO_VERIFY_SERVICE_SID!)
    //   .verifications.create({ to: `+91${phone}`, channel: "sms" });
    console.log(`[TWILIO] OTP ${otp} → +91${phone}`);
  } else {
    // Development: log OTP to console
    console.log(`\n╔══════════════════════════════╗`);
    console.log(`║   JANVAANI OTP SERVICE     ║`);
    console.log(`║  Phone: +91${phone}         ║`);
    console.log(`║  OTP:   ${otp}              ║`);
    console.log(`║  Valid: 5 minutes            ║`);
    console.log(`╚══════════════════════════════╝\n`);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body  = await request.json();
    const phone = (body.phone || "").toString().replace(/\D/g, "").slice(-10);

    if (!/^[6-9]\d{9}$/.test(phone)) {
      return NextResponse.json({ error: "Enter a valid 10-digit Indian mobile number." }, { status: 400 });
    }

    let otp: string;
    try {
      otp = await createOTP(phone);
    } catch (e: unknown) {
      if (e instanceof Error && e.message === "RATE_LIMITED") {
        return NextResponse.json({ error: "Please wait 60 seconds before requesting another OTP." }, { status: 429 });
      }
      throw e;
    }

    await sendSMS(phone, otp);

    return NextResponse.json({
      success: true,
      message: process.env.NODE_ENV === "development"
        ? `OTP sent (check server console for dev OTP).`
        : `OTP sent to +91${phone.slice(0,2)}****${phone.slice(-3)}.`,
      expiresIn: 300, // seconds
    });
  } catch (err) {
    console.error("[SEND-OTP]", err);
    return NextResponse.json({ error: "Failed to send OTP. Please try again." }, { status: 500 });
  }
}
