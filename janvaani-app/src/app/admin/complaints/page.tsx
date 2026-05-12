"use client";
import { useState, useEffect, useCallback } from "react";
import AppShell from "@/components/AppShell";
import { motion } from "framer-motion";
import { useRealtimeEvents } from "@/lib/useRealtimeEvents";

const urgencyColor: Record<string, string> = {
  Low: "#10b981", Medium: "#f59e0b", High: "#f97316", Critical: "#ef4444",
};
const statusColor: Record<string, string> = {
  Pending: "#f59e0b", Assigned: "#06b6d4", "In Progress": "#818cf8", Resolved: "#10b981", Rejected: "#ef4444",
};

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [realtimeBadge, setRealtimeBadge] = useState(false);

  const fetchComplaints = useCallback(() => {
    fetch(`/api/admin/complaints?status=${filterStatus}`, { credentials: "include" })
      .then(res => res.json())
      .then(data => {
        setComplaints(data.complaints || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [filterStatus]);

  useEffect(() => {
    setLoading(true);
    fetchComplaints();
  }, [fetchComplaints]);

  // Real-time SSE — refresh list on new complaint or update
  const { connected } = useRealtimeEvents({
    "complaint:new": () => {
      setRealtimeBadge(true);
      fetchComplaints();
    },
    "task:update": () => {
      fetchComplaints();
    },
    "complaint:update": () => {
      fetchComplaints();
    },
  });

  const filtered = search
    ? complaints.filter(c =>
        c.trackingId?.toLowerCase().includes(search.toLowerCase()) ||
        c.title?.toLowerCase().includes(search.toLowerCase()) ||
        c.citizen?.fullName?.toLowerCase().includes(search.toLowerCase())
      )
    : complaints;

  return (
    <AppShell>
      <div style={{ maxWidth: 1200, margin: "0 auto", paddingBottom: "2rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.75rem" }}>All Complaints</h1>
              {/* Live indicator */}
              <div style={{
                display: "flex", alignItems: "center", gap: "0.35rem", padding: "0.2rem 0.6rem",
                borderRadius: 20, fontSize: "0.7rem", fontWeight: 700,
                background: connected ? "rgba(16,185,129,0.12)" : "rgba(239,68,68,0.1)",
                color: connected ? "#10b981" : "#ef4444",
                border: `1px solid ${connected ? "rgba(16,185,129,0.3)" : "rgba(239,68,68,0.25)"}`,
              }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: connected ? "#10b981" : "#ef4444", animation: connected ? "pulse 2s infinite" : "none" }} />
                {connected ? "LIVE" : "OFFLINE"}
              </div>
              {realtimeBadge && (
                <button
                  onClick={() => setRealtimeBadge(false)}
                  style={{ background: "rgba(79,70,229,0.15)", border: "1px solid rgba(79,70,229,0.3)", borderRadius: 20, padding: "0.2rem 0.6rem", fontSize: "0.7rem", color: "#818cf8", cursor: "pointer", fontWeight: 600 }}
                >
                  New complaint received
                </button>
              )}
            </div>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>Manage and assign civic issues</p>
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button className="btn btn-secondary btn-sm" onClick={fetchComplaints}>Refresh</button>
          </div>
        </div>

        <div className="card" style={{ padding: "1.5rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", flexWrap: "wrap", gap: "0.75rem" }}>
            <input
              className="input"
              placeholder="Search by ID, title, or citizen name..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ maxWidth: 300 }}
            />
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              {["all", "Pending", "Assigned", "In Progress", "Resolved"].map(s => (
                <button key={s} onClick={() => setFilterStatus(s)} style={{
                  padding: "0.4rem 0.8rem", borderRadius: 8, border: "none", cursor: "pointer", fontSize: "0.75rem", fontWeight: 600,
                  background: filterStatus === s ? "rgba(79,70,229,0.2)" : "rgba(255,255,255,0.05)",
                  color: filterStatus === s ? "#818cf8" : "var(--text-muted)", transition: "all 0.2s",
                }}>{s === "all" ? "All Status" : s}</button>
              ))}
            </div>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                  {["Tracking ID", "Issue", "Department (AI)", "Priority", "Status", "Citizen", "Officer", "Actions"].map(h => (
                    <th key={h} style={{ padding: "0.75rem", textAlign: "left", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={8} style={{ padding: "2rem", textAlign: "center", color: "var(--text-muted)" }}>Loading records...</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={8} style={{ padding: "2rem", textAlign: "center", color: "var(--text-muted)" }}>No complaints found.</td></tr>
                ) : filtered.map((c: any) => (
                  <motion.tr
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    key={c.id}
                    style={{ borderBottom: "1px solid rgba(255,255,255,0.04)", transition: "background 0.2s" }}
                    onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.025)")}
                    onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                  >
                    <td style={{ padding: "0.75rem", fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "var(--text-secondary)" }}>{c.trackingId}</td>
                    <td style={{ padding: "0.75rem", fontSize: "0.85rem", maxWidth: 220 }}>
                      <div style={{ fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.title}</div>
                      <div style={{ color: "var(--text-muted)", fontSize: "0.75rem" }}>{c.ward}</div>
                    </td>
                    <td style={{ padding: "0.75rem" }}>
                      <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text-primary)" }}>{c.department?.name || c.department || "Unknown"}</div>
                      {c.aiConfidence && <div style={{ fontSize: "0.65rem", color: "#818cf8" }}>AI Conf: {(c.aiConfidence * 100).toFixed(0)}%</div>}
                    </td>
                    <td style={{ padding: "0.75rem" }}><span style={{ color: urgencyColor[c.urgency], fontWeight: 700, fontSize: "0.78rem" }}>● {c.urgency}</span></td>
                    <td style={{ padding: "0.75rem" }}>
                      <span className="badge" style={{
                        background: `${statusColor[c.status] || "#f59e0b"}15`,
                        color: statusColor[c.status] || "#f59e0b",
                        border: `1px solid ${statusColor[c.status] || "#f59e0b"}30`,
                        fontSize: "0.7rem",
                      }}>{c.status}</span>
                    </td>
                    <td style={{ padding: "0.75rem", fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                      {c.citizen?.fullName || c.citizen}<br />
                      {c.citizen?.phone && <span style={{ fontSize: "0.65rem", color: "var(--text-muted)" }}>{c.citizen?.phone}</span>}
                    </td>
                    <td style={{ padding: "0.75rem", fontSize: "0.8rem", color: (c.officer?.fullName || c.officer) ? "var(--text-secondary)" : "#ef4444" }}>
                      {c.officer?.fullName || c.officer || "Unassigned"}
                    </td>
                    <td style={{ padding: "0.75rem" }}>
                      <AssignModal complaint={c} onSaved={fetchComplaints} />
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

// Inline assign modal component
function AssignModal({ complaint, onSaved }: { complaint: any; onSaved: () => void }) {
  const [open, setOpen] = useState(false);
  const [officers, setOfficers] = useState<any[]>([]);
  const [selectedOfficer, setSelectedOfficer] = useState(complaint.officerId || "");
  const [selectedStatus, setSelectedStatus] = useState(complaint.status);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open && officers.length === 0) {
      fetch("/api/admin/officers", { credentials: "include" })
        .then(r => r.json())
        .then(d => setOfficers((d.officers || []).map((o: any) => ({
          id: o.user?.id || o.userId,
          fullName: o.user?.fullName || "Unknown",
          deptName: o.department?.name || "",
        }))));
    }
  }, [open]);

  const save = async () => {
    setSaving(true);
    await fetch(`/api/admin/complaints/${complaint.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        status: selectedStatus !== complaint.status ? selectedStatus : undefined,
        officerId: selectedOfficer !== complaint.officerId ? selectedOfficer : undefined,
      }),
    });
    setSaving(false);
    setOpen(false);
    onSaved();
  };

  return (
    <>
      <button className="btn btn-primary btn-sm" style={{ padding: "0.3rem 0.6rem", fontSize: "0.72rem" }} onClick={() => setOpen(true)}>
        Update
      </button>
      {open && (
        <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}
          onClick={() => !saving && setOpen(false)}>
          <div className="glass-card" style={{ maxWidth: 420, width: "100%", padding: "1.75rem" }} onClick={e => e.stopPropagation()}>
            <h2 style={{ fontWeight: 800, fontSize: "1.1rem", marginBottom: "0.25rem" }}>Update Complaint</h2>
            <p style={{ color: "var(--text-muted)", fontSize: "0.8rem", marginBottom: "1.25rem", fontFamily: "var(--font-mono)" }}>{complaint.trackingId}</p>

            <label className="label">Status</label>
            <select className="input" value={selectedStatus} onChange={e => setSelectedStatus(e.target.value)} style={{ marginBottom: "1rem" }}>
              {["Pending", "Assigned", "In Progress", "Resolved", "Rejected"].map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            <label className="label">Assign Officer</label>
            <select className="input" value={selectedOfficer} onChange={e => setSelectedOfficer(e.target.value)} style={{ marginBottom: "1.5rem" }}>
              <option value="">-- Unassigned --</option>
              {officers.map((o: any) => (
                <option key={o.id} value={o.id}>{o.fullName} — {o.deptName}</option>
              ))}
            </select>

            <div style={{ display: "flex", gap: "0.75rem" }}>
              <button className="btn btn-secondary" style={{ flex: 1, justifyContent: "center" }} onClick={() => setOpen(false)} disabled={saving}>Cancel</button>
              <button className="btn btn-primary" style={{ flex: 2, justifyContent: "center" }} onClick={save} disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
