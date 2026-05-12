"use client";
import { useState, useEffect } from "react";
import AppShell from "@/components/AppShell";
import { motion } from "framer-motion";
import { useRealtimeEvents } from "@/lib/useRealtimeEvents";

export default function OfficerEmergency() {
  const [sosAlerts, setSosAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSos = () => {
    fetch("/api/sos?status=all", { credentials: "include" })
      .then(r => r.json())
      .then(d => { setSosAlerts(d.alerts || []); setLoading(false); });
  };

  useEffect(() => { fetchSos(); }, []);

  useRealtimeEvents({
    "sos:new": (data) => setSosAlerts(prev => [data, ...prev]),
    "sos:update": (data) => setSosAlerts(prev => prev.map(s => s.id === data.id ? { ...s, ...data } : s)),
  });

  const updateStatus = async (id: string, status: string) => {
    await fetch(`/api/sos/${id}/status`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      credentials: "include", body: JSON.stringify({ status }),
    });
    fetchSos();
  };

  const statusColor: Record<string, string> = { active: "#ef4444", assigned: "#f59e0b", responding: "#06b6d4", resolved: "#10b981", cancelled: "#6b7280" };
  const active = sosAlerts.filter(s => s.status === "active" || s.status === "assigned" || s.status === "responding");
  const past = sosAlerts.filter(s => s.status === "resolved" || s.status === "cancelled");

  return (
    <AppShell>
      <div style={{ maxWidth: 1200, margin: "0 auto", paddingBottom: "2rem" }}>
        <div style={{ marginBottom: "2rem" }}>
          <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.75rem" }}>🆘 SOS Alerts</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>Real-time emergency alerts from citizens</p>
        </div>

        {loading ? (
          <div className="skeleton" style={{ height: 300, borderRadius: 14 }} />
        ) : (
          <>
            {active.length > 0 && (
              <div style={{ marginBottom: "2rem" }}>
                <h2 style={{ fontWeight: 700, fontSize: "1rem", marginBottom: "1rem", color: "#ef4444" }}> Active ({active.length})</h2>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  {active.map((s, i) => (
                    <motion.div key={s.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                      style={{ padding: "1.25rem", borderRadius: 14, background: `${statusColor[s.status]}0d`, border: `1px solid ${statusColor[s.status]}30` }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.6rem" }}>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>
                            {s.emergencyType?.toUpperCase()} Emergency
                          </div>
                          <div style={{ color: "var(--text-muted)", fontSize: "0.78rem" }}>
                            Citizen: {s.citizen?.fullName || s.citizenName} · {s.citizen?.phone || s.citizenPhone}
                          </div>
                          {s.address && <div style={{ color: "var(--text-muted)", fontSize: "0.78rem" }}> {s.address}</div>}
                          {s.description && <div style={{ color: "var(--text-secondary)", fontSize: "0.82rem", marginTop: "0.35rem" }}>{s.description}</div>}
                        </div>
                        <span className="badge" style={{ background: `${statusColor[s.status]}18`, color: statusColor[s.status], border: `1px solid ${statusColor[s.status]}30`, fontSize: "0.72rem", textTransform: "capitalize" }}>{s.status}</span>
                      </div>
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        {s.status === "active" && (
                          <button onClick={() => updateStatus(s.id, "responding")} style={{ padding: "0.4rem 0.85rem", borderRadius: 8, background: "rgba(6,182,212,0.15)", border: "1px solid rgba(6,182,212,0.3)", color: "#06b6d4", fontSize: "0.78rem", fontWeight: 600, cursor: "pointer" }}> Respond</button>
                        )}
                        <button onClick={() => updateStatus(s.id, "resolved")} style={{ padding: "0.4rem 0.85rem", borderRadius: 8, background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.25)", color: "#10b981", fontSize: "0.78rem", fontWeight: 600, cursor: "pointer" }}> Resolve</button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {active.length === 0 && (
              <div className="card" style={{ padding: "3rem", textAlign: "center", color: "var(--text-muted)", marginBottom: "2rem" }}>
                <div style={{ fontSize: "3rem", marginBottom: "1rem" }}></div>
                <h2 style={{ color: "var(--text-primary)", marginBottom: "0.5rem" }}>All Clear</h2>
                <p>No active SOS alerts. You&apos;ll be notified in real-time when new emergencies arrive.</p>
              </div>
            )}

            {past.length > 0 && (
              <div>
                <h2 style={{ fontWeight: 700, fontSize: "1rem", marginBottom: "1rem", color: "var(--text-muted)" }}>History ({past.length})</h2>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  {past.slice(0, 10).map(s => (
                    <div key={s.id} style={{ padding: "0.875rem 1.25rem", borderRadius: 10, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <span style={{ fontWeight: 600, fontSize: "0.85rem" }}>{s.emergencyType?.toUpperCase()}</span>
                        <span style={{ color: "var(--text-muted)", fontSize: "0.78rem", marginLeft: "0.5rem" }}>{s.citizen?.fullName || s.citizenName}</span>
                      </div>
                      <span className="badge badge-muted" style={{ fontSize: "0.68rem", textTransform: "capitalize" }}>{s.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
