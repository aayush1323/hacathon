"use client";
import { useState, useEffect } from "react";
import AppShell from "@/components/AppShell";
import { motion, AnimatePresence } from "framer-motion";

const availColor: Record<string, string> = { online: "#10b981", offline: "#6b7280", busy: "#f59e0b" };

export default function AdminOfficers() {
  const [officers, setOfficers] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ userId: "", departmentId: "", designation: "", availability: "online" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchData = async () => {
    const [oRes, dRes] = await Promise.all([
      fetch("/api/admin/officers").then(r => r.json()),
      fetch("/api/admin/departments").then(r => r.json()),
    ]);
    setOfficers(oRes.officers || []);
    setDepartments(dRes.departments || []);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const openEdit = (o: any) => {
    setEditing(o);
    setForm({ userId: o.user.id, departmentId: o.departmentId || o.department?.id, designation: o.designation, availability: o.availability });
    setError("");
    setShowModal(true);
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      const url = editing ? `/api/admin/officers/${editing.id}` : "/api/admin/officers";
      const method = editing ? "PUT" : "POST";
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setShowModal(false);
      fetchData();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell>
      <div style={{ maxWidth: 1200, margin: "0 auto", paddingBottom: "2rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
          <div>
            <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.75rem" }}>Officers</h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>Manage department personnel</p>
          </div>
        </div>

        {loading ? (
          <div className="skeleton" style={{ height: 400, borderRadius: 14 }} />
        ) : (
          <div className="card" style={{ padding: "1.5rem" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                  {["Officer", "Department", "Designation", "Status", "Workload", "Resolution Rate", "Actions"].map(h => (
                    <th key={h} style={{ padding: "0.75rem", textAlign: "left", fontSize: "0.72rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {officers.length === 0 ? (
                  <tr><td colSpan={7} style={{ padding: "2rem", textAlign: "center", color: "var(--text-muted)" }}>No officers found.</td></tr>
                ) : officers.map((o, i) => (
                  <motion.tr key={o.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    style={{ borderBottom: "1px solid rgba(255,255,255,0.04)", transition: "background 0.15s" }}
                    onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.025)")}
                    onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                  >
                    <td style={{ padding: "0.75rem" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                        <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg,#06b6d4,#0891b2)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 700, fontSize: "0.8rem" }}>{o.user.fullName.charAt(0)}</div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: "0.85rem" }}>{o.user.fullName}</div>
                          <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>{o.user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "0.75rem" }}><span className="badge badge-muted" style={{ fontSize: "0.72rem" }}>{o.department?.name || "—"}</span></td>
                    <td style={{ padding: "0.75rem", fontSize: "0.82rem", color: "var(--text-secondary)" }}>{o.designation}</td>
                    <td style={{ padding: "0.75rem" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", fontSize: "0.78rem", fontWeight: 600, color: availColor[o.availability] || "#6b7280" }}>
                        <span style={{ width: 7, height: 7, borderRadius: "50%", background: availColor[o.availability] || "#6b7280" }} />
                        {o.availability}
                      </span>
                    </td>
                    <td style={{ padding: "0.75rem", fontSize: "0.85rem", fontWeight: 700 }}>{o.workload}</td>
                    <td style={{ padding: "0.75rem" }}>
                      <span style={{ fontSize: "0.82rem", fontWeight: 700, color: o.resolutionRate >= 90 ? "#10b981" : o.resolutionRate >= 70 ? "#f59e0b" : "#ef4444" }}>{o.resolutionRate}%</span>
                    </td>
                    <td style={{ padding: "0.75rem" }}>
                      <button onClick={() => openEdit(o)} style={{ padding: "0.3rem 0.65rem", borderRadius: 6, background: "rgba(79,70,229,0.12)", border: "1px solid rgba(79,70,229,0.25)", color: "#818cf8", fontSize: "0.72rem", cursor: "pointer" }}>Edit</button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {showModal && editing && (
          <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }} onClick={() => !saving && setShowModal(false)}>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card" style={{ maxWidth: 440, width: "100%", padding: "2rem" }} onClick={e => e.stopPropagation()}
            >
              <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.25rem", marginBottom: "1.5rem" }}>Edit Officer</h2>
              {error && <div style={{ padding: "0.75rem", borderRadius: 10, background: "rgba(239,68,68,0.1)", color: "#f87171", fontSize: "0.85rem", marginBottom: "1rem" }}>{error}</div>}
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div className="input-group">
                  <label className="label">Department</label>
                  <select className="input" value={form.departmentId} onChange={e => setForm(f => ({ ...f, departmentId: e.target.value }))}>
                    {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
                <div className="input-group"><label className="label">Designation</label><input className="input" value={form.designation} onChange={e => setForm(f => ({ ...f, designation: e.target.value }))} /></div>
                <div className="input-group">
                  <label className="label">Availability</label>
                  <select className="input" value={form.availability} onChange={e => setForm(f => ({ ...f, availability: e.target.value }))}>
                    <option value="online">Online</option>
                    <option value="offline">Offline</option>
                    <option value="busy">Busy</option>
                  </select>
                </div>
                <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.5rem" }}>
                  <button className="btn btn-secondary" style={{ flex: 1, justifyContent: "center" }} onClick={() => setShowModal(false)} disabled={saving}>Cancel</button>
                  <button className="btn btn-primary" style={{ flex: 2, justifyContent: "center" }} onClick={handleSave} disabled={saving}>{saving ? "Saving..." : "Update"}</button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AppShell>
  );
}
