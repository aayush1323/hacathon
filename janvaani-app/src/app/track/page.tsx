"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import AppShell from "@/components/AppShell";
import { useRealtimeEvents } from "@/lib/useRealtimeEvents";

const STATUS_ORDER = ["Pending", "Assigned", "In Progress", "Resolved"];
const STATUS_COLOR: Record<string, string> = {
  Pending:     "#f59e0b",
  Assigned:    "#06b6d4",
  "In Review": "#a78bfa",
  "In Progress": "#818cf8",
  Resolved:    "#10b981",
  Rejected:    "#ef4444",
};

function TimelineStep({ label, date, note, done, color, isLast }: {
  label: string; date?: string; note?: string; done: boolean; color: string; isLast?: boolean;
}) {
  return (
    <div style={{ display: "flex", gap: "1rem", position: "relative" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{
          width: 32, height: 32, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
          background: done ? `linear-gradient(135deg,${color},${color}88)` : "rgba(255,255,255,0.06)",
          border: done ? "none" : "1px solid rgba(255,255,255,0.12)",
          boxShadow: done ? `0 0 14px ${color}50` : "none",
          fontSize: "0.7rem", fontWeight: 700, color: done ? "white" : "var(--text-muted)",
        }}>
          {done ? "" : "○"}
        </div>
        {!isLast && (
          <div style={{ width: 2, flex: 1, minHeight: 28, background: done ? `${color}60` : "rgba(255,255,255,0.07)", margin: "4px 0" }} />
        )}
      </div>
      <div style={{ paddingBottom: isLast ? 0 : "1.5rem", flex: 1, opacity: done ? 1 : 0.45 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.2rem" }}>
          <span style={{ fontWeight: 700, fontSize: "0.88rem", color: done ? color : "var(--text-muted)" }}>{label}</span>
          {date && <span style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>{date}</span>}
        </div>
        {note && <p style={{ color: "var(--text-secondary)", fontSize: "0.8rem", lineHeight: 1.55, margin: 0 }}>{note}</p>}
      </div>
    </div>
  );
}

export default function TrackPage() {
  const searchParams = useSearchParams();
  const [trackingInput, setTrackingInput] = useState(searchParams.get("id") || "");
  const [loading, setLoading] = useState(false);
  const [complaint, setComplaint] = useState<any>(null);
  const [error, setError] = useState("");

  const handleSearch = async (id?: string) => {
    const query = (id ?? trackingInput).trim().toUpperCase();
    if (!query) return;
    if (id !== trackingInput) setTrackingInput(query);
    setLoading(true);
    setError("");
    
    try {
      const res = await fetch(`/api/complaints/track/${encodeURIComponent(query)}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Complaint not found.");
        setComplaint(null);
      } else {
        setComplaint(data.complaint);
      }
    } catch {
      setError("Network error. Please try again.");
      setComplaint(null);
    }
    setLoading(false);
  };

  // Auto-search if tracking ID is in URL
  useEffect(() => {
    const id = searchParams.get("id");
    if (id) handleSearch(id);
  }, []);

  useRealtimeEvents({
    "complaint:update": (data) => {
      if (complaint && data.complaint?.trackingId === complaint.trackingId) {
        handleSearch(complaint.trackingId);
      }
    },
    "task:update": (data) => {
      if (complaint) {
        handleSearch(complaint.trackingId);
      }
    }
  });

  const currentStatus = complaint?.status || "";
  const statusIdx = STATUS_ORDER.indexOf(currentStatus);

  const slaHours = complaint?.department?.slaHours ?? 48;
  const elapsed = complaint
    ? Math.floor((Date.now() - new Date(complaint.createdAt).getTime()) / 3_600_000)
    : 0;
  const slaProgress = Math.min((elapsed / slaHours) * 100, 100);
  const slaColor = slaProgress > 80 ? "#ef4444" : slaProgress > 60 ? "#f97316" : "#10b981";

  return (
    <AppShell>
      <div style={{ maxWidth: 820, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "2rem" }}>
          <Link href="/dashboard" style={{ color: "var(--text-muted)", textDecoration: "none", fontSize: "0.875rem" }}>← Dashboard</Link>
          <span style={{ color: "var(--text-muted)" }}>/</span>
          <span style={{ color: "var(--text-primary)", fontSize: "0.875rem" }}>Track Complaint</span>
        </div>

        <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.75rem", marginBottom: "0.25rem" }}>Track Your Complaint</h1>
        <p style={{ color: "var(--text-secondary)", marginBottom: "2rem" }}>Enter your tracking ID to get real-time status updates.</p>

        {/* Search bar */}
        <div style={{ display: "flex", gap: "0.75rem", marginBottom: "2rem" }}>
          <input
            className="input"
            value={trackingInput}
            onChange={e => setTrackingInput(e.target.value.toUpperCase())}
            placeholder="Enter Tracking ID — e.g. JV-A1B2C3D4"
            style={{ flex: 1, fontFamily: "var(--font-mono)", letterSpacing: "0.05em" }}
            onKeyDown={e => e.key === "Enter" && handleSearch()}
          />
          <button className="btn btn-primary" onClick={() => handleSearch()} disabled={loading}>
            {loading ? "Searching..." : "Track"}
          </button>
        </div>

        {error && (
          <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 12, padding: "1rem 1.25rem", marginBottom: "1.5rem", color: "#ef4444", fontSize: "0.875rem" }}>
            {error}
          </div>
        )}

        {complaint && (
          <div className="animate-fade-in">
            {/* Complaint header card */}
            <div className="card" style={{ padding: "1.75rem", marginBottom: "1.25rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem", marginBottom: "1.25rem" }}>
                <div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.78rem", color: "var(--text-muted)", marginBottom: "0.4rem" }}>{complaint.trackingId}</div>
                  <h2 style={{ fontWeight: 700, fontSize: "1.15rem", marginBottom: "0.5rem", maxWidth: 500 }}>{complaint.title}</h2>
                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                    <span className="badge badge-primary">{complaint.category}</span>
                    <span className="badge badge-warning">{complaint.urgency}</span>
                    <span className="badge" style={{
                      background: `${STATUS_COLOR[complaint.status] || "#f59e0b"}18`,
                      color: STATUS_COLOR[complaint.status] || "#f59e0b",
                      border: `1px solid ${STATUS_COLOR[complaint.status] || "#f59e0b"}30`,
                    }}>{complaint.status}</span>
                  </div>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.25rem" }}>
                {[
                  { label: "Department",        value: complaint.department?.name || "Pending Assignment" },
                  { label: "Assigned Officer",   value: complaint.officer?.fullName || "Not yet assigned" },
                  { label: "Location",           value: complaint.address || complaint.ward || "N/A" },
                  { label: "Submitted",          value: new Date(complaint.createdAt).toLocaleString("en-IN") },
                ].map(row => (
                  <div key={row.label} style={{ display: "flex", gap: "0.6rem", alignItems: "flex-start" }}>
                    <div>
                      <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", fontWeight: 600, marginBottom: "0.15rem" }}>{row.label}</div>
                      <div style={{ fontSize: "0.85rem", lineHeight: 1.4 }}>{row.value}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* SLA tracker */}
              <div style={{ background: "rgba(255,255,255,0.03)", borderRadius: 10, padding: "1rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                  <span style={{ fontSize: "0.8rem", fontWeight: 600 }}>SLA Progress</span>
                  <span style={{ fontSize: "0.8rem", color: slaColor, fontWeight: 700 }}>{elapsed}h of {slaHours}h used</span>
                </div>
                <div className="progress-bar">
                  <div style={{ height: "100%", borderRadius: 3, background: slaColor, width: `${slaProgress}%`, transition: "width 1s ease" }} />
                </div>
                <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.5rem" }}>
                  SLA Deadline: {new Date(complaint.slaDeadline).toLocaleString("en-IN")}
                </div>
              </div>
            </div>

            {/* Description card */}
            <div className="card" style={{ padding: "1.5rem", marginBottom: "1.25rem" }}>
              <h3 style={{ fontWeight: 700, marginBottom: "0.75rem", fontSize: "0.95rem" }}>Complaint Description</h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem", lineHeight: 1.7 }}>{complaint.description}</p>
            </div>

            {/* Timeline */}
            <div className="card" style={{ padding: "1.75rem", marginBottom: "1.25rem" }}>
              <h3 style={{ fontWeight: 700, marginBottom: "1.5rem" }}>Complaint Timeline</h3>

              {/* Standard status steps */}
              <div>
                {STATUS_ORDER.map((status, i) => {
                  const isDone = statusIdx >= i || complaint.status === "Resolved";
                  // Find matching task update for this status
                  const update = complaint.taskUpdates?.find((u: any) => u.newValue === status || (status === "Pending" && u.action === "status_change" && u.newValue === "Pending"));
                  return (
                    <TimelineStep
                      key={status}
                      label={status}
                      date={update ? new Date(update.createdAt).toLocaleString("en-IN") : undefined}
                      note={update?.note || undefined}
                      done={isDone}
                      color={STATUS_COLOR[status] || "#818cf8"}
                      isLast={i === STATUS_ORDER.length - 1}
                    />
                  );
                })}
              </div>

              {/* Officer activity notes */}
              {complaint.taskUpdates?.filter((u: any) => u.action === "note" && u.note).length > 0 && (
                <div style={{ marginTop: "1.5rem", paddingTop: "1.5rem", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                  <h4 style={{ fontWeight: 700, fontSize: "0.85rem", marginBottom: "0.75rem", color: "var(--text-secondary)" }}>Officer Updates</h4>
                  {complaint.taskUpdates
                    .filter((u: any) => u.action === "note" && u.note)
                    .map((u: any) => (
                      <div key={u.id} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 10, padding: "0.75rem 1rem", marginBottom: "0.5rem" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem" }}>
                          <span style={{ fontSize: "0.78rem", fontWeight: 600, color: "#818cf8" }}>{u.user?.fullName} ({u.user?.role})</span>
                          <span style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>{new Date(u.createdAt).toLocaleString("en-IN")}</span>
                        </div>
                        <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)", margin: 0 }}>{u.note}</p>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
