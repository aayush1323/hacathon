"use client";
import { useState, useEffect } from "react";
import AppShell from "@/components/AppShell";
import { motion, AnimatePresence } from "framer-motion";
import { useRealtimeEvents } from "@/lib/useRealtimeEvents";

const sevColor: Record<string, string> = { Info: "#06b6d4", Warning: "#f59e0b", Critical: "#ef4444" };

export default function AdminAlerts() {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [sosAlerts, setSosAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: "", message: "", severity: "Warning", zone: "All" });
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    const [aRes, sRes] = await Promise.all([
      fetch("/api/admin/alerts").then(r => r.json()),
      fetch("/api/sos?status=all", { credentials: "include" }).then(r => r.json()),
    ]);
    setAlerts(aRes.alerts || []);
    setSosAlerts(sRes.alerts || []);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  // Real-time SOS listener
  useRealtimeEvents({
    "sos:new": (data) => {
      setSosAlerts(prev => [data, ...prev]);
    },
    "sos:update": (data) => {
      setSosAlerts(prev => prev.map(s => s.id === data.id ? { ...s, ...data } : s));
    },
  });

  const handleCreate = async () => {
    if (!form.title || !form.message) return;
    setSaving(true);
    await fetch("/api/admin/alerts", {
      method: "POST", headers: { "Content-Type": "application/json" },
      credentials: "include", body: JSON.stringify(form),
    });
    setSaving(false);
    setShowModal(false);
    setForm({ title: "", message: "", severity: "Warning", zone: "All" });
    fetchData();
  };

  const toggleAlert = async (id: string, active: boolean) => {
    await fetch(`/api/admin/alerts/${id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !active }),
    });
    fetchData();
  };

  const deleteAlert = async (id: string) => {
    if (!confirm("Delete this alert?")) return;
    await fetch(`/api/admin/alerts/${id}`, { method: "DELETE" });
    fetchData();
  };

  const updateSosStatus = async (id: string, status: string) => {
    await fetch(`/api/sos/${id}/status`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      credentials: "include", body: JSON.stringify({ status }),
    });
    fetchData();
  };

  return (
    <AppShell>
      <div style={{ maxWidth: 1200, margin: "0 auto", paddingBottom: "2rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
          <div>
            <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.75rem" }}>Emergency Alerts</h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>Broadcast critical information & manage SOS</p>
          </div>
          <button className="btn btn-danger btn-sm" onClick={() => setShowModal(true)}> New Alert</button>
        </div>

        {/* Live SOS Alerts */}
        {sosAlerts.filter(s => s.status === "active" || s.status === "assigned").length > 0 && (
          <div style={{ marginBottom: "2rem" }}>
            <h2 style={{ fontWeight: 700, fontSize: "1rem", marginBottom: "1rem", color: "#ef4444" }}>🆘 Live SOS Alerts ({sosAlerts.filter(s => s.status === "active" || s.status === "assigned").length})</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {sosAlerts.filter(s => s.status === "active" || s.status === "assigned").map(s => (
                <motion.div key={s.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                  style={{ padding: "1.25rem", borderRadius: 14, background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)", display: "flex", alignItems: "center", gap: "1rem" }}
                >
                  <div style={{ width: 42, height: 42, borderRadius: "50%", background: "linear-gradient(135deg,#ef4444,#dc2626)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.2rem", flexShrink: 0 }}>🆘</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>{s.emergencyType?.toUpperCase()} — {s.citizen?.fullName || s.citizenName}</div>
                    <div style={{ color: "var(--text-muted)", fontSize: "0.78rem" }}>{s.address || "Location pending"} · {s.citizen?.phone || s.citizenPhone}</div>
                    {s.description && <div style={{ color: "var(--text-secondary)", fontSize: "0.78rem", marginTop: "0.25rem" }}>{s.description}</div>}
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    {s.status === "active" && (
                      <button onClick={() => updateSosStatus(s.id, "responding")} style={{ padding: "0.4rem 0.8rem", borderRadius: 8, background: "rgba(16,185,129,0.15)", border: "1px solid rgba(16,185,129,0.3)", color: "#10b981", fontSize: "0.75rem", fontWeight: 600, cursor: "pointer" }}>Respond</button>
                    )}
                    <button onClick={() => updateSosStatus(s.id, "resolved")} style={{ padding: "0.4rem 0.8rem", borderRadius: 8, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "var(--text-muted)", fontSize: "0.75rem", cursor: "pointer" }}>Resolve</button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* City Alerts */}
        {loading ? (
          <div className="skeleton" style={{ height: 200, borderRadius: 14 }} />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {alerts.map((a, i) => (
              <motion.div key={a.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                style={{ padding: "1.25rem", borderRadius: 14, background: `${sevColor[a.severity] || "#f59e0b"}08`, border: `1px solid ${sevColor[a.severity] || "#f59e0b"}25`, display: "flex", alignItems: "center", gap: "1rem", opacity: a.active ? 1 : 0.5 }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.3rem" }}>
                    <span style={{ fontWeight: 700, fontSize: "0.9rem" }}>{a.title}</span>
                    <span className="badge" style={{ background: `${sevColor[a.severity]}18`, color: sevColor[a.severity], border: `1px solid ${sevColor[a.severity]}30`, fontSize: "0.65rem" }}>{a.severity}</span>
                    {!a.active && <span className="badge badge-muted" style={{ fontSize: "0.65rem" }}>Inactive</span>}
                  </div>
                  <div style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>{a.message}</div>
                  <div style={{ color: "var(--text-muted)", fontSize: "0.72rem", marginTop: "0.3rem" }}> {a.zone} · {new Date(a.createdAt).toLocaleDateString()}</div>
                </div>
                <div style={{ display: "flex", gap: "0.4rem" }}>
                  <button onClick={() => toggleAlert(a.id, a.active)} style={{ padding: "0.3rem 0.6rem", borderRadius: 6, background: a.active ? "rgba(239,68,68,0.1)" : "rgba(16,185,129,0.1)", border: `1px solid ${a.active ? "rgba(239,68,68,0.2)" : "rgba(16,185,129,0.2)"}`, color: a.active ? "#f87171" : "#10b981", fontSize: "0.72rem", cursor: "pointer" }}>{a.active ? "Deactivate" : "Activate"}</button>
                  <button onClick={() => deleteAlert(a.id)} style={{ padding: "0.3rem 0.6rem", borderRadius: 6, background: "transparent", border: "1px solid rgba(255,255,255,0.08)", color: "var(--text-muted)", fontSize: "0.72rem", cursor: "pointer" }}>×</button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Create Alert Modal */}
      <AnimatePresence>
        {showModal && (
          <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }} onClick={() => !saving && setShowModal(false)}>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card" style={{ maxWidth: 480, width: "100%", padding: "2rem" }} onClick={e => e.stopPropagation()}
            >
              <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.25rem", marginBottom: "1.5rem" }}> New City Alert</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div className="input-group"><label className="label">Title</label><input className="input" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Heavy Rain Warning" /></div>
                <div className="input-group"><label className="label">Message</label><textarea className="input textarea" value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} placeholder="Alert details..." style={{ minHeight: 80 }} /></div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                  <div className="input-group">
                    <label className="label">Severity</label>
                    <select className="input" value={form.severity} onChange={e => setForm(f => ({ ...f, severity: e.target.value }))}>
                      <option value="Info">Info</option><option value="Warning">Warning</option><option value="Critical">Critical</option>
                    </select>
                  </div>
                  <div className="input-group"><label className="label">Zone</label><input className="input" value={form.zone} onChange={e => setForm(f => ({ ...f, zone: e.target.value }))} placeholder="e.g. Ward 7" /></div>
                </div>
                <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.5rem" }}>
                  <button className="btn btn-secondary" style={{ flex: 1, justifyContent: "center" }} onClick={() => setShowModal(false)} disabled={saving}>Cancel</button>
                  <button className="btn btn-danger" style={{ flex: 2, justifyContent: "center" }} onClick={handleCreate} disabled={saving}>{saving ? "Sending..." : " Broadcast Alert"}</button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AppShell>
  );
}
