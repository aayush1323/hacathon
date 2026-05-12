"use client";
import { useState, useEffect } from "react";
import AppShell from "@/components/AppShell";
import { motion, AnimatePresence } from "framer-motion";

export default function AdminDepartments() {
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ name: "", code: "", description: "", slaHours: 48 });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchDepts = () => {
    fetch("/api/admin/departments").then(r => r.json()).then(d => {
      setDepartments(d.departments || []);
      setLoading(false);
    });
  };

  useEffect(() => { fetchDepts(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", code: "", description: "", slaHours: 48 });
    setError("");
    setShowModal(true);
  };

  const openEdit = (dept: any) => {
    setEditing(dept);
    setForm({ name: dept.name, code: dept.code, description: dept.description || "", slaHours: dept.slaHours });
    setError("");
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.code) { setError("Name and code are required"); return; }
    setSaving(true);
    setError("");
    try {
      const url = editing ? `/api/admin/departments/${editing.id}` : "/api/admin/departments";
      const method = editing ? "PUT" : "POST";
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setShowModal(false);
      fetchDepts();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this department?")) return;
    const res = await fetch(`/api/admin/departments/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) { alert(data.error); return; }
    fetchDepts();
  };

  return (
    <AppShell>
      <div style={{ maxWidth: 1200, margin: "0 auto", paddingBottom: "2rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
          <div>
            <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.75rem" }}>Departments</h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>Manage agencies and SLAs</p>
          </div>
          <button className="btn btn-primary btn-sm" onClick={openCreate}>+ New Department</button>
        </div>

        {loading ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem" }}>
            {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 180, borderRadius: 14 }} />)}
          </div>
        ) : departments.length === 0 ? (
          <div className="card" style={{ padding: "3rem", textAlign: "center", color: "var(--text-muted)" }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}></div>
            <h2 style={{ color: "var(--text-primary)", marginBottom: "0.5rem" }}>No Departments Yet</h2>
            <p>Create your first department to start managing civic operations.</p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem" }}>
            {departments.map((d, i) => (
              <motion.div key={d.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="card" style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "1.05rem", marginBottom: "0.25rem" }}> {d.name}</div>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem", color: "var(--text-muted)", background: "rgba(255,255,255,0.06)", padding: "0.15rem 0.5rem", borderRadius: 4 }}>{d.code}</span>
                  </div>
                  <div style={{ display: "flex", gap: "0.4rem" }}>
                    <button onClick={() => openEdit(d)} style={{ padding: "0.25rem 0.5rem", borderRadius: 6, background: "rgba(79,70,229,0.12)", border: "1px solid rgba(79,70,229,0.25)", color: "#818cf8", fontSize: "0.72rem", cursor: "pointer" }}>Edit</button>
                    <button onClick={() => handleDelete(d.id)} style={{ padding: "0.25rem 0.5rem", borderRadius: 6, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", color: "#f87171", fontSize: "0.72rem", cursor: "pointer" }}>×</button>
                  </div>
                </div>
                {d.description && <p style={{ color: "var(--text-muted)", fontSize: "0.8rem", lineHeight: 1.5 }}>{d.description}</p>}
                <div style={{ display: "flex", gap: "1rem", fontSize: "0.78rem" }}>
                  <span style={{ color: "var(--text-secondary)" }}> <strong>{d._count?.officers || 0}</strong> officers</span>
                  <span style={{ color: "var(--text-secondary)" }}> <strong>{d._count?.complaints || 0}</strong> complaints</span>
                </div>
                <div style={{ padding: "0.6rem 0.875rem", background: "rgba(255,255,255,0.04)", borderRadius: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>SLA Deadline</span>
                  <span style={{ fontSize: "0.82rem", fontWeight: 700, color: d.slaHours <= 24 ? "#ef4444" : d.slaHours <= 48 ? "#f59e0b" : "#10b981" }}>{d.slaHours}h</span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }} onClick={() => !saving && setShowModal(false)}>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card" style={{ maxWidth: 480, width: "100%", padding: "2rem" }} onClick={e => e.stopPropagation()}
            >
              <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.25rem", marginBottom: "1.5rem" }}>
                {editing ? "Edit Department" : "New Department"}
              </h2>
              {error && <div style={{ padding: "0.75rem", borderRadius: 10, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", color: "#f87171", fontSize: "0.85rem", marginBottom: "1rem" }}>{error}</div>}
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div className="input-group"><label className="label">Department Name</label><input className="input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Municipal Infrastructure" /></div>
                <div className="input-group"><label className="label">Code</label><input className="input" value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} placeholder="e.g. INFRA" maxLength={6} /></div>
                <div className="input-group"><label className="label">Description</label><textarea className="input textarea" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="What this department handles..." style={{ minHeight: 80 }} /></div>
                <div className="input-group"><label className="label">SLA Hours</label><input className="input" type="number" value={form.slaHours} onChange={e => setForm(f => ({ ...f, slaHours: parseInt(e.target.value) || 48 }))} /></div>
                <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.5rem" }}>
                  <button className="btn btn-secondary" style={{ flex: 1, justifyContent: "center" }} onClick={() => setShowModal(false)} disabled={saving}>Cancel</button>
                  <button className="btn btn-primary" style={{ flex: 2, justifyContent: "center" }} onClick={handleSave} disabled={saving}>{saving ? "Saving..." : editing ? "Update" : "Create"}</button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AppShell>
  );
}
