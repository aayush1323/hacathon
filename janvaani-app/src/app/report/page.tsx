"use client";
import { useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AppShell from "@/components/AppShell";

const ISSUE_TYPES = [
  { id: "infrastructure", label: "Roads & Potholes", color: "#f59e0b", dept: "Municipal Department" },
  { id: "water",         label: "Water Supply",      color: "#06b6d4", dept: "Water Supply Dept" },
  { id: "electricity",   label: "Electricity",        color: "#f97316", dept: "Electricity Board" },
  { id: "sanitation",    label: "Garbage / Drain",    color: "#10b981", dept: "Sanitation Dept" },
  { id: "health",        label: "Health Services",    color: "#ef4444", dept: "Health Department" },
  { id: "education",     label: "Education",          color: "#8b5cf6", dept: "Education Dept" },
  { id: "environment",   label: "Environment",        color: "#22c55e", dept: "Environment Dept" },
  { id: "corruption",    label: "Corruption / Bribe", color: "#ec4899", dept: "Anti-Corruption Bureau" },
  { id: "transport",     label: "Public Transport",   color: "#a78bfa", dept: "Transport Dept" },
  { id: "other",         label: "Other",              color: "#6b7280", dept: "General Administration" },
];

const URGENCY_OPTS = [
  { id: "Low",      label: "Low",      desc: "Non-urgent, can wait" },
  { id: "Medium",   label: "Medium",   desc: "Needs attention soon" },
  { id: "High",     label: "High",     desc: "Urgent, affecting daily life" },
  { id: "Critical", label: "Critical", desc: "Emergency, immediate action" },
];

export default function ReportPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [urgency, setUrgency] = useState("Medium");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [trackingId, setTrackingId] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzed, setAnalyzed] = useState(false);

  const handleAIAnalysis = async () => {
    if (description.length < 10) return;
    setAnalyzing(true);
    // Simulate AI API call
    await new Promise(r => setTimeout(r, 1500));
    const descLower = description.toLowerCase();
    if (descLower.includes("emergency") || descLower.includes("accident") || descLower.includes("blood") || descLower.includes("fire") || descLower.includes("critical")) {
      setUrgency("Critical");
    } else if (descLower.includes("urgent") || descLower.includes("water") || descLower.includes("leak") || descLower.includes("power") || descLower.includes("blocked")) {
      setUrgency("High");
    } else if (descLower.includes("pothole") || descLower.includes("garbage") || descLower.includes("dog") || descLower.includes("street")) {
      setUrgency("Medium");
    } else {
      setUrgency("Low");
    }
    setAnalyzed(true);
    setAnalyzing(false);
  };

  const selectedIssue = ISSUE_TYPES.find(t => t.id === selectedType);

  // Real GPS location fetch
  const fetchCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser.");
      return;
    }
    setLocating(true);
    setLocationError("");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        setLatitude(lat);
        setLongitude(lon);
        // Reverse geocode using our backend proxy to Nominatim
        try {
          const res = await fetch("/api/location/reverse-geocode", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ lat, lon }),
          });
          if (res.ok) {
            const data = await res.json();
            setAddress(data.fullAddress || `${lat.toFixed(5)}, ${lon.toFixed(5)}`);
          } else {
            setAddress(`${lat.toFixed(5)}, ${lon.toFixed(5)}`);
          }
        } catch {
          setAddress(`${lat.toFixed(5)}, ${lon.toFixed(5)}`);
        }
        setLocating(false);
      },
      (err) => {
        setLocating(false);
        setLocationError(
          err.code === 1
            ? "Location access denied. Please enable location permissions and try again."
            : "Unable to retrieve your location. Enter it manually."
        );
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  }, []);

  const handleSubmit = async () => {
    if (!selectedType || description.length < 20) return;
    setSubmitting(true);
    setSubmitError("");
    try {
      const res = await fetch("/api/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          title: title.trim() || `${selectedIssue?.label} — ${description.slice(0, 60)}`,
          description: description.trim(),
          category: selectedType,
          urgency,
          address: address || null,
          latitude,
          longitude,
          anonymous,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "Failed to submit. Please try again.");
        setSubmitting(false);
        return;
      }
      setTrackingId(data.trackingId);
      setSubmitted(true);
    } catch {
      setSubmitError("Network error. Please check your connection.");
    }
    setSubmitting(false);
  };

  if (submitted) {
    return (
      <AppShell>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
          <div className="glass-card" style={{ maxWidth: 500, width: "100%", padding: "3rem", textAlign: "center" }}>
            <div style={{ width: 64, height: 64, borderRadius: "50%", background: "linear-gradient(135deg,#10b981,#059669)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1.5rem", fontSize: "1.75rem" }}>&#10003;</div>
            <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.75rem", marginBottom: "0.75rem" }}>Complaint Filed!</h1>
            <p style={{ color: "var(--text-secondary)", marginBottom: "1.5rem", lineHeight: 1.7 }}>
              Your complaint has been received and routed to <strong style={{ color: "#818cf8" }}>{selectedIssue?.dept}</strong> with <strong style={{ color: "#f97316" }}>{urgency.toUpperCase()}</strong> priority.
            </p>
            <div style={{ background: "rgba(79,70,229,0.1)", border: "1px solid rgba(79,70,229,0.25)", borderRadius: 12, padding: "1.25rem", marginBottom: "2rem" }}>
              <div style={{ color: "var(--text-muted)", fontSize: "0.8rem", marginBottom: "0.5rem" }}>YOUR TRACKING ID</div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: "1.5rem", fontWeight: 700, color: "#818cf8" }}>{trackingId}</div>
              <div style={{ color: "var(--text-muted)", fontSize: "0.75rem", marginTop: "0.5rem" }}>Save this ID to track your complaint status</div>
            </div>
            <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center" }}>
              <Link href={`/track?id=${trackingId}`} className="btn btn-primary">Track Complaint</Link>
              <Link href="/dashboard" className="btn btn-secondary">Dashboard</Link>
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div style={{ maxWidth: 760, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "2rem" }}>
          <Link href="/dashboard" style={{ color: "var(--text-muted)", textDecoration: "none", fontSize: "0.875rem" }}>← Dashboard</Link>
          <span style={{ color: "var(--text-muted)" }}>/</span>
          <span style={{ color: "var(--text-primary)", fontSize: "0.875rem" }}>File Complaint</span>
        </div>

        <div style={{ marginBottom: "2rem" }}>
          <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.75rem", marginBottom: "0.25rem" }}>File a Complaint</h1>
          <p style={{ color: "var(--text-secondary)" }}>Submit your issue and track it in real time.</p>
        </div>

        {/* Progress steps */}
        <div style={{ display: "flex", alignItems: "center", gap: "0", marginBottom: "2.5rem" }}>
          {["Issue Type", "Details", "Location", "Review"].map((s, i) => (
            <div key={s} style={{ display: "flex", alignItems: "center", flex: 1 }}>
              <div style={{
                width: 32, height: 32, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                fontWeight: 700, fontSize: "0.85rem",
                background: i + 1 < step ? "linear-gradient(135deg,#10b981,#059669)" : i + 1 === step ? "linear-gradient(135deg,#4f46e5,#7c3aed)" : "rgba(255,255,255,0.06)",
                color: i + 1 <= step ? "white" : "var(--text-muted)",
                border: i + 1 > step ? "1px solid rgba(255,255,255,0.1)" : "none",
                flexShrink: 0,
              }}>{i + 1 < step ? "" : i + 1}</div>
              <div style={{ flex: 1, marginLeft: "0.5rem", display: i === 3 ? "none" : "block" }}>
                <div style={{ fontSize: "0.75rem", fontWeight: 600, color: i + 1 === step ? "#818cf8" : "var(--text-muted)" }}>{s}</div>
              </div>
              {i < 3 && <div style={{ width: "100%", height: 2, background: i + 1 < step ? "#4f46e5" : "rgba(255,255,255,0.08)", margin: "0 0.5rem", flex: 1 }} />}
            </div>
          ))}
        </div>

        {/* Step 1: Issue type */}
        {step === 1 && (
          <div className="animate-fade-in">
            <h2 style={{ fontWeight: 700, marginBottom: "1.25rem" }}>What type of issue is this?</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: "0.75rem", marginBottom: "2rem" }}>
              {ISSUE_TYPES.map(type => (
                <button key={type.id} onClick={() => setSelectedType(type.id)} style={{
                  padding: "1.25rem", borderRadius: 12, border: `2px solid ${selectedType === type.id ? type.color : "rgba(255,255,255,0.08)"}`,
                  background: selectedType === type.id ? `${type.color}15` : "rgba(255,255,255,0.03)",
                  cursor: "pointer", transition: "all 0.2s", textAlign: "center",
                  transform: selectedType === type.id ? "scale(1.03)" : "scale(1)",
                }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: `${type.color}25`, margin: "0 auto 0.5rem", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <div style={{ width: 12, height: 12, borderRadius: "50%", background: type.color }} />
                  </div>
                  <div style={{ fontSize: "0.82rem", fontWeight: 600, color: selectedType === type.id ? type.color : "var(--text-secondary)" }}>{type.label}</div>
                </button>
              ))}
            </div>
            {selectedType && (
              <div style={{ background: "rgba(79,70,229,0.08)", border: "1px solid rgba(79,70,229,0.2)", borderRadius: 10, padding: "0.875rem 1.25rem", marginBottom: "1.5rem", fontSize: "0.875rem", color: "#818cf8" }}>
                Will be routed to: <strong>{selectedIssue?.dept}</strong>
              </div>
            )}
            <button className="btn btn-primary btn-lg" disabled={!selectedType} onClick={() => setStep(2)} style={{ width: "100%", opacity: selectedType ? 1 : 0.5 }}>Continue</button>
          </div>
        )}

        {/* Step 2: Description + urgency */}
        {step === 2 && (
          <div className="animate-fade-in">
            <h2 style={{ fontWeight: 700, marginBottom: "1.25rem" }}>Describe the issue</h2>

            <div style={{ marginBottom: "1.25rem" }}>
              <label className="label">Issue Title (optional)</label>
              <input className="input" value={title} onChange={e => setTitle(e.target.value)}
                placeholder="Brief title for your complaint"
                style={{ marginBottom: "1rem" }} />
              <label className="label">Description *</label>
              <textarea className="input textarea" value={description} onChange={e => { setDescription(e.target.value); setAnalyzed(false); }}
                placeholder="Describe the issue in detail. You can write in Hindi, English, or any regional language..."
                style={{ minHeight: 140 }} />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "0.5rem" }}>
                {!analyzed ? (
                  <button className="btn btn-secondary btn-sm" onClick={handleAIAnalysis} disabled={analyzing || description.length < 10} style={{ background: "rgba(79,70,229,0.15)", color: "#818cf8", borderColor: "rgba(79,70,229,0.3)" }}>
                    {analyzing ? (
                      <><span style={{ width: 14, height: 14, border: "2px solid rgba(129,140,248,0.3)", borderTopColor: "#818cf8", borderRadius: "50%", animation: "spin-slow 0.7s linear infinite", display: "inline-block", marginRight: 6 }} /> AI Analyzing...</>
                    ) : (
                      "AI Analyze Urgency"
                    )}
                  </button>
                ) : (
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.85rem" }}>
                    <span style={{ color: "var(--text-muted)" }}>AI Urgency Assessment:</span>
                    <span style={{ 
                      fontWeight: 700, 
                      color: urgency === "Critical" ? "#ef4444" : urgency === "High" ? "#f97316" : urgency === "Medium" ? "#f59e0b" : "#10b981",
                      background: "rgba(255,255,255,0.05)", padding: "0.2rem 0.6rem", borderRadius: 6
                    }}>
                      {urgency}
                    </span>
                    <button onClick={() => setAnalyzed(false)} style={{ background: "none", border: "none", color: "#818cf8", fontSize: "0.7rem", cursor: "pointer", textDecoration: "underline" }}>Re-analyze</button>
                  </div>
                )}
                <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{description.length}/1000 characters</span>
              </div>
            </div>

            {/* Anonymous toggle */}
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem", padding: "0.875rem 1.25rem", background: "rgba(255,255,255,0.03)", borderRadius: 10, border: "1px solid rgba(255,255,255,0.08)" }}>
              <button onClick={() => setAnonymous(!anonymous)} style={{
                width: 44, height: 24, borderRadius: 12, background: anonymous ? "#4f46e5" : "rgba(255,255,255,0.12)",
                border: "none", cursor: "pointer", position: "relative", transition: "all 0.3s",
              }}>
                <div style={{ width: 18, height: 18, borderRadius: "50%", background: "white", position: "absolute", top: 3, left: anonymous ? 23 : 3, transition: "left 0.3s" }} />
              </button>
              <div>
                <div style={{ fontWeight: 600, fontSize: "0.875rem" }}>Anonymous Reporting</div>
                <div style={{ color: "var(--text-muted)", fontSize: "0.78rem" }}>Your identity will be hidden from department officers</div>
              </div>
            </div>

            <div style={{ display: "flex", gap: "0.75rem" }}>
              <button className="btn btn-secondary btn-lg" onClick={() => setStep(1)} style={{ flex: 1 }}>Back</button>
              <button className="btn btn-primary btn-lg" disabled={!analyzed} onClick={() => setStep(3)} style={{ flex: 2, opacity: !analyzed ? 0.5 : 1 }}>
                {!analyzed ? "Analyze to Continue" : "Continue"}
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Location */}
        {step === 3 && (
          <div className="animate-fade-in">
            <h2 style={{ fontWeight: 700, marginBottom: "1.25rem" }}>Where is the issue?</h2>

            <button
              onClick={fetchCurrentLocation}
              disabled={locating}
              className="btn btn-secondary"
              style={{ width: "100%", marginBottom: "1rem", justifyContent: "center", opacity: locating ? 0.7 : 1 }}
            >
              {locating ? "Fetching your location..." : "Use My Current Location (GPS)"}
            </button>

            {locationError && (
              <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 10, padding: "0.75rem 1rem", marginBottom: "1rem", fontSize: "0.82rem", color: "#ef4444" }}>
                {locationError}
              </div>
            )}

            {latitude && longitude && (
              <div style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.25)", borderRadius: 10, padding: "0.75rem 1rem", marginBottom: "1rem", fontSize: "0.82rem", color: "#10b981" }}>
                GPS coordinates captured: {latitude.toFixed(5)}, {longitude.toFixed(5)}
              </div>
            )}

            <div style={{ textAlign: "center", color: "var(--text-muted)", fontSize: "0.8rem", marginBottom: "1rem" }}>— or enter manually —</div>
            <label className="label">Full Address</label>
            <input className="input" value={address} onChange={e => setAddress(e.target.value)} placeholder="House No, Street, Landmark, Ward, City" style={{ marginBottom: "1.5rem" }} />

            <div style={{ display: "flex", gap: "0.75rem" }}>
              <button className="btn btn-secondary btn-lg" onClick={() => setStep(2)} style={{ flex: 1 }}>Back</button>
              <button className="btn btn-primary btn-lg" disabled={!address} onClick={() => setStep(4)} style={{ flex: 2, opacity: address ? 1 : 0.5 }}>Review & Submit</button>
            </div>
          </div>
        )}

        {/* Step 4: Review */}
        {step === 4 && (
          <div className="animate-fade-in">
            <h2 style={{ fontWeight: 700, marginBottom: "1.25rem" }}>Review Your Complaint</h2>
            <div className="card" style={{ padding: "1.5rem", marginBottom: "1.5rem" }}>
              {[
                { label: "Issue Type", value: selectedIssue?.label },
                { label: "Department", value: selectedIssue?.dept },
                { label: "Title", value: title || `${selectedIssue?.label} issue` },
                { label: "Description", value: description },
                { label: "Urgency", value: urgency.toUpperCase() },
                { label: "Location", value: address || "Not specified" },
                { label: "Coordinates", value: latitude ? `${latitude.toFixed(5)}, ${longitude?.toFixed(5)}` : "Not captured" },
                { label: "Anonymous", value: anonymous ? "Yes" : "No" },
              ].map(row => (
                <div key={row.label} style={{ display: "flex", gap: "1rem", paddingBottom: "0.875rem", marginBottom: "0.875rem", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                  <span style={{ color: "var(--text-muted)", fontSize: "0.82rem", fontWeight: 600, minWidth: 110 }}>{row.label}</span>
                  <span style={{ fontSize: "0.875rem", flex: 1, lineHeight: 1.5 }}>{row.value}</span>
                </div>
              ))}
            </div>

            {submitError && (
              <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 10, padding: "0.75rem 1rem", marginBottom: "1rem", fontSize: "0.82rem", color: "#ef4444" }}>
                {submitError}
              </div>
            )}

            <div style={{ display: "flex", gap: "0.75rem" }}>
              <button className="btn btn-secondary btn-lg" onClick={() => setStep(3)} style={{ flex: 1 }}>Edit</button>
              <button className="btn btn-primary btn-lg" onClick={handleSubmit} disabled={submitting} style={{ flex: 2 }}>
                {submitting ? "Submitting..." : "Submit Complaint"}
              </button>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
