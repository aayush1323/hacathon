import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { lat, lon } = await request.json();

    if (!lat || !lon) {
      return NextResponse.json({ error: "Latitude and Longitude are required." }, { status: 400 });
    }

    // Use OpenStreetMap Nominatim for free reverse geocoding
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`,
      {
        headers: {
          "User-Agent": "JANVAANI-Governance-Platform/1.0",
        },
      }
    );

    if (!response.ok) throw new Error("Geocoding service unavailable");

    const data = await response.json();
    const address = data.address || {};

    // Map Nominatim fields to JANVAANI schema
    const result = {
      fullAddress: data.display_name,
      city: address.city || address.town || address.village || address.suburb || "Unknown City",
      state: address.state || "Unknown State",
      ward: address.suburb || address.neighbourhood || address.residential || "General Ward",
      postcode: address.postcode,
      country: address.country,
    };

    return NextResponse.json(result);
  } catch (err) {
    console.error("[REVERSE-GEOCODE]", err);
    return NextResponse.json({ error: "Failed to fetch location details." }, { status: 500 });
  }
}
