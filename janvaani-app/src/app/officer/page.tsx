"use client";
import { useState, useEffect } from "react";
import { useAuth } from "@/store/authContext";
import AppShell from "@/components/AppShell";
import { motion } from "framer-motion";
import { useRealtimeEvents } from "@/lib/useRealtimeEvents";

const statusColor: Record<string, string> = { "Pending": "#f59e0b", "Assigned": "#06b6d4", "In Progress": "#818cf8", "Resolved": "#10b981" };
const urgencyColor: Record<string, string> = { "Low": "#10b981", "Medium": "#f59e0b", "High": "#f97316", "Critical": "#ef4444" };

export default function OfficerDashboard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<any[]>([]);
  const [officer, setOfficer] = useState<any>(null);
  const [sosAlerts, setSosAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    const [tRes, sRes] = await Promise.all([
      fetch("/api/officer/tasks", { credentials: "include" }).then(r => r.json()),
      fetch("/api/sos?status=active", { credentials: "include" }).then(r => r.json()),
    ]);
    setTasks(tRes.tasks || []);
    setOfficer(tRes.officer || null);
    setSosAlerts(sRes.alerts || []);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  useRealtimeEvents({
    "sos:new": (data) => setSosAlerts(prev => [data, ...prev]),
    "sos:update": (data) => setSosAlerts(prev => prev.map(s => s.id === data.id ? { ...s, ...data } : s)),
    "task:update": () => fetchData(),
  });

  const updateStatus = async (id: string, status: string) => {
    await fetch(`/api/officer/tasks/${id}/status`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      credentials: "include", body: JSON.stringify({ status }),
    });
    fetchData();
  };

  const pending = tasks.filter(t => t.status === "Pending" || t.status === "Assigned").length;
  const inProgress = tasks.filter(t => t.status === "In Progress").length;
  const resolved = tasks.filter(t => t.status === "Resolved").length;

  return (
    <AppShell>
      <div style={{ maxWidth: 1200, margin: "0 auto", paddingBottom: "2rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
          <div>
            <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.75rem" }}>Officer Dashboard</h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>
              {officer?.department?.name || "Field Operations"} · {officer?.designation || "Officer"}
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#10b981" }} />
            <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "#10b981" }}>Online</span>
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1rem", marginBottom: "2rem" }}>
          {[
            { label: "Total Assigned", value: tasks.length, icon: "", color: "#818cf8" },
            { label: "Pending/New", value: pending, icon: "", color: "#f59e0b" },
            { label: "In Progress", value: inProgress, icon: "", color: "#06b6d4" },
            { label: "Resolved", value: resolved, icon: "", color: "#10b981" },
          ].map(s => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card-stat" style={{ padding: "1.25rem" }}>
              <div style={{ fontSize: "1.2rem", marginBottom: "0.5rem" }}>{s.icon}</div>
              <div style={{ fontSize: "1.75rem", fontWeight: 900, fontFamily: "var(--font-display)", color: s.color }}>{s.value}</div>
              <div style={{ color: "var(--text-muted)", fontSize: "0.75rem", marginTop: "0.15rem" }}>{s.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Live SOS */}
        {sosAlerts.length > 0 && (
          <div style={{ marginBottom: "2rem" }}>
            <h2 style={{ fontWeight: 700, fontSize: "1rem", marginBottom: "0.875rem", color: "#ef4444" }}>🆘 Live SOS Alerts</h2>
            {sosAlerts.filter(s => s.status === "active").map(s => (
              <motion.div key={s.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                style={{ padding: "1.25rem", borderRadius: 14, background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)", marginBottom: "0.75rem", display: "flex", alignItems: "center", gap: "1rem" }}
              >
                <div style={{ width: 42, height: 42, borderRadius: "50%", background: "linear-gradient(135deg,#ef4444,#dc2626)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.2rem", flexShrink: 0, animation: "pulse-glow 1.5s ease infinite" }}>🆘</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>{s.emergencyType?.toUpperCase()} — {s.citizen?.fullName || s.citizenName}</div>
                  <div style={{ color: "var(--text-muted)", fontSize: "0.78rem" }}>{s.address || "Location pending"}</div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Active Tasks */}
        <div className="card" style={{ padding: "1.5rem" }}>
          <h2 style={{ fontWeight: 700, marginBottom: "1.25rem", fontSize: "1rem" }}> My Active Tasks</h2>
          {loading ? (
            <div className="skeleton" style={{ height: 200, borderRadius: 8 }} />
          ) : tasks.length === 0 ? (
            <div style={{ padding: "2rem", textAlign: "center", color: "var(--text-muted)" }}>No tasks assigned yet.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {tasks.filter(t => t.status !== "Resolved").map((t, i) => (
                <motion.div key={t.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                  style={{ padding: "1.1rem 1.25rem", borderRadius: 12, background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.06)" }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.6rem" }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: "0.875rem", marginBottom: "0.2rem" }}>{t.title}</div>
                      <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                        <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem", color: "var(--text-muted)" }}>{t.trackingId}</span>
                        <span style={{ color: "var(--text-muted)" }}>·</span>
                        <span style={{ fontSize: "0.72rem", color: urgencyColor[t.urgency], fontWeight: 600 }}>● {t.urgency}</span>
                        <span style={{ color: "var(--text-muted)" }}>·</span>
                        <span style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>{t.ward}</span>
                      </div>
                    </div>
                    <span className="badge" style={{ background: `${statusColor[t.status]}18`, color: statusColor[t.status], border: `1px solid ${statusColor[t.status]}30` }}>{t.status}</span>
                  </div>
                  <div style={{ color: "var(--text-muted)", fontSize: "0.78rem", marginBottom: "0.75rem" }}>Citizen: {t.citizen?.fullName} · {t.citizen?.phone}</div>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    {(t.status === "Assigned" || t.status === "Pending") && (
                      <button onClick={() => updateStatus(t.id, "In Progress")} style={{ padding: "0.35rem 0.75rem", borderRadius: 8, background: "rgba(79,70,229,0.12)", border: "1px solid rgba(79,70,229,0.25)", color: "#818cf8", fontSize: "0.75rem", fontWeight: 600, cursor: "pointer" }}>▶ Start Work</button>
                    )}
                    {t.status === "In Progress" && (
                      <button onClick={() => updateStatus(t.id, "Resolved")} style={{ padding: "0.35rem 0.75rem", borderRadius: 8, background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.25)", color: "#10b981", fontSize: "0.75rem", fontWeight: 600, cursor: "pointer" }}> Resolve</button>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
