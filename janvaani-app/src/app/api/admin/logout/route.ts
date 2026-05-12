import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST() {
  try {
    const cookieStore = cookies();
    cookieStore.delete("jv_access_token");
    cookieStore.delete("jv_refresh_token");
    cookieStore.delete("jv_role");
    
    return NextResponse.json({ success: true, message: "Admin logged out successfully" });
  } catch (err) {
    return NextResponse.json({ error: "Logout failed" }, { status: 500 });
  }
}
