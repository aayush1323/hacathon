"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import { motion, AnimatePresence } from "framer-motion";

const urgencyColor: Record<string, string> = { "Low": "#10b981", "Medium": "#f59e0b", "High": "#f97316", "Critical": "#ef4444" };
const statusColor: Record<string, string> = { "Pending": "#f59e0b", "Assigned": "#06b6d4", "In Progress": "#818cf8", "Resolved": "#10b981" };

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch("/api/admin/dashboard")
      .then(res => res.json())
      .then(json => {
        setData(json);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const filtered = filter === "all" ? data?.recentComplaints || [] : (data?.recentComplaints || []).filter((c: any) => c.status.toLowerCase() === filter || c.urgency.toLowerCase() === filter);

  return (
    <AppShell>
      <div style={{ maxWidth: 1200, margin: "0 auto", paddingBottom: "2rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
          <div>
            <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.75rem" }}>Admin Dashboard</h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>Pune Municipal Corporation · Live View</p>
          </div>
          <div style={{ display: "flex", gap: "0.75rem" }}>
            <button className="btn btn-danger btn-sm"> Issue Alert</button>
            <Link href="/" className="btn btn-ghost btn-sm">← Portal</Link>
          </div>
        </div>

        {/* Stats */}
        {loading ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: "0.875rem", marginBottom: "2rem" }}>
            {[1,2,3,4,5,6].map(i => <div key={i} className="skeleton" style={{ height: 110, borderRadius: 12 }} />)}
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: "0.875rem", marginBottom: "2rem" }}>
            {data?.stats?.map((s: any) => (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} key={s.label} className="card-stat" style={{ padding: "1.25rem" }}>
                <div style={{ fontSize: "1.1rem", marginBottom: "0.5rem" }}>{s.icon}</div>
                <div style={{ fontSize: "1.5rem", fontWeight: 900, fontFamily: "var(--font-display)", color: s.color }}>{s.value}</div>
                <div style={{ color: "var(--text-muted)", fontSize: "0.72rem", marginTop: "0.15rem" }}>{s.label}</div>
                <div style={{ color: "#10b981", fontSize: "0.7rem", marginTop: "0.2rem", fontWeight: 600 }}>{s.delta}</div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Main content area */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "1.25rem" }}>
          {/* Complaints table */}
          <div className="card" style={{ padding: "1.5rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
              <h2 style={{ fontWeight: 700 }}> Live Complaints</h2>
              <div style={{ display: "flex", gap: "0.4rem" }}>
                {["all", "pending", "critical", "resolved"].map(f => (
                  <button key={f} onClick={() => setFilter(f)} style={{
                    padding: "0.3rem 0.65rem", borderRadius: 8, border: "none", cursor: "pointer",
                    fontSize: "0.75rem", fontWeight: 600, textTransform: "capitalize",
                    background: filter === f ? "rgba(239,68,68,0.18)" : "rgba(255,255,255,0.05)",
                    color: filter === f ? "#f87171" : "var(--text-muted)", transition: "all 0.2s",
                  }}>{f}</button>
                ))}
              </div>
            </div>

            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                    {["ID","Title","Category","Urgency","Status","Officer","Actions"].map(h => (
                      <th key={h} style={{ padding: "0.5rem 0.75rem", textAlign: "left", fontSize: "0.72rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={7} style={{ padding: "2rem", textAlign: "center", color: "var(--text-muted)" }}>Loading complaints...</td></tr>
                  ) : filtered.length === 0 ? (
                    <tr><td colSpan={7} style={{ padding: "2rem", textAlign: "center", color: "var(--text-muted)" }}>No complaints found.</td></tr>
                  ) : filtered.map((c: any) => (
                    <motion.tr initial={{ opacity: 0 }} animate={{ opacity: 1 }} key={c.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)", transition: "background 0.15s" }}
                      onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.025)")}
                      onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                    >
                      <td style={{ padding: "0.75rem", fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "var(--text-muted)" }}>{c.id}</td>
                      <td style={{ padding: "0.75rem", fontSize: "0.82rem", maxWidth: 180 }}>
                        <div style={{ fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.title}</div>
                        <div style={{ color: "var(--text-muted)", fontSize: "0.7rem" }}>{c.ward}</div>
                      </td>
                      <td style={{ padding: "0.75rem" }}><span className="badge badge-muted" style={{ fontSize: "0.68rem" }}>{c.category}</span></td>
                      <td style={{ padding: "0.75rem" }}><span style={{ color: urgencyColor[c.urgency], fontWeight: 700, fontSize: "0.78rem" }}>● {c.urgency}</span></td>
                      <td style={{ padding: "0.75rem" }}><span className="badge" style={{ background: `${statusColor[c.status] || "#f59e0b"}15`, color: statusColor[c.status] || "#f59e0b", border: `1px solid ${statusColor[c.status] || "#f59e0b"}30`, fontSize: "0.68rem" }}>{c.status}</span></td>
                      <td style={{ padding: "0.75rem", fontSize: "0.8rem", color: c.officer === "Unassigned" ? "#ef4444" : "var(--text-secondary)" }}>{c.officer}</td>
                      <td style={{ padding: "0.75rem" }}>
                        <div style={{ display: "flex", gap: "0.4rem" }}>
                          <button style={{ padding: "0.25rem 0.6rem", borderRadius: 6, background: "rgba(79,70,229,0.12)", border: "1px solid rgba(79,70,229,0.25)", color: "#818cf8", fontSize: "0.72rem", cursor: "pointer" }}>Assign</button>
                          <button style={{ padding: "0.25rem 0.6rem", borderRadius: 6, background: "transparent", border: "1px solid rgba(255,255,255,0.08)", color: "var(--text-muted)", fontSize: "0.72rem", cursor: "pointer" }}>View</button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right panel */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            {/* Department performance */}
            <div className="card" style={{ padding: "1.5rem" }}>
              <h3 style={{ fontWeight: 700, marginBottom: "1.25rem", fontSize: "0.9rem" }}> Department Performance</h3>
              {loading ? <div className="skeleton" style={{ height: 100, borderRadius: 8 }} /> : data?.deptPerf?.map((d: any) => (
                <div key={d.name} style={{ marginBottom: "1rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem" }}>
                    <span style={{ fontSize: "0.78rem", fontWeight: 600 }}>{d.name}</span>
                    <span style={{ fontSize: "0.78rem", color: d.rate >= 90 ? "#10b981" : d.rate >= 80 ? "#f59e0b" : "#ef4444", fontWeight: 700 }}>{d.rate}%</span>
                  </div>
                  <div className="progress-bar">
                    <div style={{ height: "100%", borderRadius: 3, background: d.rate >= 90 ? "#10b981" : d.rate >= 80 ? "#f59e0b" : "#ef4444", width: `${d.rate}%`, transition: "width 1s ease" }} />
                  </div>
                  <div style={{ fontSize: "0.68rem", color: "var(--text-muted)", marginTop: "0.2rem" }}>{d.resolved}/{d.total} resolved · avg {d.avgTime}</div>
                </div>
              ))}
            </div>

            {/* SLA Alerts */}
            <div className="card" style={{ padding: "1.5rem" }}>
              <h3 style={{ fontWeight: 700, marginBottom: "1rem", fontSize: "0.9rem" }}> SLA Breach Alerts</h3>
              {loading ? <div className="skeleton" style={{ height: 60, borderRadius: 8 }} /> : data?.alerts?.map((a: any) => (
                <div key={a.id} style={{ padding: "0.75rem", borderRadius: 8, background: `${a.color}0f`, border: `1px solid ${a.color}25`, marginBottom: "0.6rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.2rem" }}>
                    <span style={{ fontSize: "0.78rem", fontWeight: 700 }}>{a.title}</span>
                    <span style={{ fontSize: "0.7rem", color: a.color, fontWeight: 700 }}>{a.hours}</span>
                  </div>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem", color: "var(--text-muted)" }}>{a.id}</span>
                </div>
              ))}
              <button className="btn btn-danger btn-sm" style={{ width: "100%", justifyContent: "center", marginTop: "0.5rem" }}> Escalate All</button>
            </div>

            {/* AI Insights */}
            <div style={{ padding: "1.25rem", background: "rgba(79,70,229,0.06)", border: "1px solid rgba(79,70,229,0.18)", borderRadius: 14 }}>
              <h3 style={{ fontWeight: 700, marginBottom: "0.875rem", fontSize: "0.9rem" }}> AI Insights</h3>
              {[
                " Sanitation complaints up 34% in Ward 12 — deploy extra crew",
                " MG Road corridor: 8 infrastructure complaints in 2km radius — schedule bulk repair",
                " Electricity dept avg resolution: 22h — best performing this week",
              ].map((insight, i) => (
                <div key={i} style={{ fontSize: "0.78rem", color: "var(--text-secondary)", padding: "0.5rem 0", borderBottom: i < 2 ? "1px solid rgba(255,255,255,0.05)" : "none", lineHeight: 1.6 }}>{insight}</div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
