"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import AppShell from "@/components/AppShell";
import { useRealtimeEvents } from "@/lib/useRealtimeEvents";

const STATUS_ORDER = ["Pending", "Assigned", "In Progress", "Resolved"];
const STATUS_COLOR: Record<string, string> = {
  Pending:       "#f59e0b",
  Assigned:      "#06b6d4",
  "In Review":   "#a78bfa",
  "In Progress": "#818cf8",
  Resolved:      "#10b981",
  Rejected:      "#ef4444",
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

export default function TrackComplaintPage() {
  const { complaintId } = useParams<{ complaintId: string }>();
  const [complaint, setComplaint] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchComplaint = () => {
    if (!complaintId) return;
    fetch(`/api/complaints/track/${encodeURIComponent(complaintId.toUpperCase())}`)
      .then(r => r.json())
      .then(data => {
        if (data.error) setError(data.error);
        else setComplaint(data.complaint);
        setLoading(false);
      })
      .catch(() => {
        setError("Network error. Please try again.");
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchComplaint();
  }, [complaintId]);

  useRealtimeEvents({
    "complaint:update": (data) => {
      if (data.complaint?.trackingId === complaintId.toUpperCase()) {
        fetchComplaint();
      }
    },
    "task:update": (data) => {
      // Refresh to get new task status/timeline updates
      fetchComplaint();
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
          <Link href="/track" style={{ color: "var(--text-muted)", textDecoration: "none", fontSize: "0.875rem" }}>← Track</Link>
          <span style={{ color: "var(--text-muted)" }}>/</span>
          <span style={{ color: "var(--text-primary)", fontFamily: "var(--font-mono)", fontSize: "0.875rem" }}>{complaintId?.toUpperCase()}</span>
        </div>

        {loading && (
          <div>
            <div className="skeleton" style={{ height: 180, borderRadius: 14, marginBottom: "1.25rem" }} />
            <div className="skeleton" style={{ height: 120, borderRadius: 14, marginBottom: "1.25rem" }} />
            <div className="skeleton" style={{ height: 260, borderRadius: 14 }} />
          </div>
        )}

        {error && !loading && (
          <div style={{ textAlign: "center", padding: "4rem 2rem" }}>
            <div style={{ fontSize: "0.875rem", color: "#ef4444", marginBottom: "1.5rem" }}>{error}</div>
            <Link href="/track" className="btn btn-primary">Search Again</Link>
          </div>
        )}

        {complaint && (
          <div className="animate-fade-in">
            {/* Header card */}
            <div className="card" style={{ padding: "1.75rem", marginBottom: "1.25rem" }}>
              <div style={{ marginBottom: "1.25rem" }}>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.78rem", color: "var(--text-muted)", marginBottom: "0.4rem" }}>{complaint.trackingId}</div>
                <h1 style={{ fontWeight: 700, fontSize: "1.15rem", marginBottom: "0.5rem" }}>{complaint.title}</h1>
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

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.25rem" }}>
                {[
                  { label: "Department",      value: complaint.department?.name || "Pending Assignment" },
                  { label: "Assigned Officer", value: complaint.officer?.fullName || "Not yet assigned" },
                  { label: "Location",         value: complaint.address || complaint.ward || "N/A" },
                  { label: "Submitted",        value: new Date(complaint.createdAt).toLocaleString("en-IN") },
                ].map(row => (
                  <div key={row.label}>
                    <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", fontWeight: 600, marginBottom: "0.15rem" }}>{row.label}</div>
                    <div style={{ fontSize: "0.85rem" }}>{row.value}</div>
                  </div>
                ))}
              </div>

              {/* SLA */}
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

            {/* Description */}
            <div className="card" style={{ padding: "1.5rem", marginBottom: "1.25rem" }}>
              <h3 style={{ fontWeight: 700, marginBottom: "0.75rem", fontSize: "0.95rem" }}>Description</h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem", lineHeight: 1.7, margin: 0 }}>{complaint.description}</p>
            </div>

            {/* Timeline */}
            <div className="card" style={{ padding: "1.75rem" }}>
              <h3 style={{ fontWeight: 700, marginBottom: "1.5rem" }}>Complaint Timeline</h3>
              <div>
                {STATUS_ORDER.map((status, i) => {
                  const isDone = statusIdx >= i || complaint.status === "Resolved";
                  const update = complaint.taskUpdates?.find((u: any) =>
                    u.newValue === status || (status === "Pending" && u.action === "status_change" && u.newValue === "Pending")
                  );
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

              {/* Officer notes */}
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
