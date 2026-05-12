"use client";
import { useState, useEffect, useCallback } from "react";
import AppShell from "@/components/AppShell";
import { motion } from "framer-motion";
import { useRealtimeEvents } from "@/lib/useRealtimeEvents";

const statusColor: Record<string, string> = {
  Pending: "#f59e0b", Assigned: "#06b6d4", "In Progress": "#818cf8", Resolved: "#10b981", Rejected: "#ef4444",
};
const urgencyColor: Record<string, string> = {
  Low: "#10b981", Medium: "#f59e0b", High: "#f97316", Critical: "#ef4444",
};

export default function OfficerTasks() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [noteModal, setNoteModal] = useState<any>(null);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchTasks = useCallback(() => {
    fetch(`/api/officer/tasks?status=${filter}`, { credentials: "include" })
      .then(r => r.json())
      .then(d => { setTasks(d.tasks || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [filter]);

  useEffect(() => {
    setLoading(true);
    fetchTasks();
  }, [fetchTasks]);

  // Real-time SSE — reload tasks when assignment or status changes
  const { connected } = useRealtimeEvents({
    "task:update": (data) => {
      // If it affects this officer, refresh
      fetchTasks();
    },
    "task:new": () => {
      fetchTasks();
    },
    "complaint:update": () => {
      fetchTasks();
    },
  });

  const updateStatus = async (id: string, status: string, addNote?: string) => {
    setSaving(true);
    await fetch(`/api/officer/tasks/${id}/status`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ status, note: addNote || null }),
    });
    setSaving(false);
    setNoteModal(null);
    setNote("");
    fetchTasks();
  };

  return (
    <AppShell>
      <div style={{ maxWidth: 1200, margin: "0 auto", paddingBottom: "2rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.75rem" }}>My Tasks</h1>
              <div style={{
                display: "flex", alignItems: "center", gap: "0.35rem", padding: "0.2rem 0.6rem",
                borderRadius: 20, fontSize: "0.7rem", fontWeight: 700,
                background: connected ? "rgba(16,185,129,0.12)" : "rgba(239,68,68,0.1)",
                color: connected ? "#10b981" : "#ef4444",
                border: `1px solid ${connected ? "rgba(16,185,129,0.3)" : "rgba(239,68,68,0.25)"}`,
              }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: connected ? "#10b981" : "#ef4444" }} />
                {connected ? "LIVE" : "OFFLINE"}
              </div>
            </div>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>Manage and resolve assigned complaints</p>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={fetchTasks}>Refresh</button>
        </div>

        {/* Filters */}
        <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem" }}>
          {["all", "Pending", "Assigned", "In Progress", "Resolved"].map(s => (
            <button key={s} onClick={() => { setFilter(s); setLoading(true); }} style={{
              padding: "0.4rem 0.85rem", borderRadius: 8, border: "none", cursor: "pointer", fontSize: "0.78rem", fontWeight: 600,
              background: filter === s ? "rgba(6,182,212,0.2)" : "rgba(255,255,255,0.05)",
              color: filter === s ? "#06b6d4" : "var(--text-muted)", transition: "all 0.2s",
            }}>{s === "all" ? "All Tasks" : s}</button>
          ))}
        </div>

        {loading ? (
          <div className="skeleton" style={{ height: 300, borderRadius: 14 }} />
        ) : tasks.length === 0 ? (
          <div className="card" style={{ padding: "3rem", textAlign: "center", color: "var(--text-muted)" }}>
            <div style={{ width: 56, height: 56, borderRadius: 14, background: "rgba(255,255,255,0.04)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem", fontSize: "1.5rem" }}>—</div>
            <h2 style={{ color: "var(--text-primary)", marginBottom: "0.5rem" }}>No Tasks</h2>
            <p>No tasks matching this filter.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {tasks.map((t, i) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="card"
                style={{ padding: "1.25rem" }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.75rem" }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "0.95rem", marginBottom: "0.25rem" }}>{t.title}</div>
                    <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap" }}>
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", color: "var(--text-muted)" }}>{t.trackingId}</span>
                      <span style={{ fontSize: "0.72rem", color: urgencyColor[t.urgency], fontWeight: 700 }}>● {t.urgency}</span>
                      <span className="badge badge-muted" style={{ fontSize: "0.68rem" }}>{t.category}</span>
                      <span style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>{t.ward}</span>
                    </div>
                  </div>
                  <span className="badge" style={{ background: `${statusColor[t.status]}18`, color: statusColor[t.status], border: `1px solid ${statusColor[t.status]}30`, fontSize: "0.72rem" }}>{t.status}</span>
                </div>

                <div style={{ fontSize: "0.82rem", color: "var(--text-secondary)", marginBottom: "0.75rem", lineHeight: 1.5 }}>{t.description}</div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", gap: "0.75rem", fontSize: "0.78rem", color: "var(--text-muted)" }}>
                    <span>Citizen: {t.citizen?.fullName}</span>
                    <span>Ph: {t.citizen?.phone}</span>
                    <span>Dept: {t.department?.name}</span>
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    {(t.status === "Assigned" || t.status === "Pending") && (
                      <>
                        <button onClick={() => updateStatus(t.id, "In Progress", "Task accepted by officer.")} style={{ padding: "0.35rem 0.75rem", borderRadius: 8, background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.25)", color: "#10b981", fontSize: "0.75rem", fontWeight: 600, cursor: "pointer" }}>
                          Accept
                        </button>
                        <button onClick={() => setNoteModal({ ...t, addNote: true, reject: true })} style={{ padding: "0.35rem 0.75rem", borderRadius: 8, background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.25)", color: "#ef4444", fontSize: "0.75rem", fontWeight: 600, cursor: "pointer" }}>
                          Reject
                        </button>
                      </>
                    )}
                    {t.status === "In Progress" && (
                      <button onClick={() => setNoteModal(t)} style={{ padding: "0.35rem 0.75rem", borderRadius: 8, background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.25)", color: "#10b981", fontSize: "0.75rem", fontWeight: 600, cursor: "pointer" }}>
                        Resolve
                      </button>
                    )}
                    <button onClick={() => setNoteModal({ ...t, addNote: true })} style={{ padding: "0.35rem 0.75rem", borderRadius: 8, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "var(--text-muted)", fontSize: "0.75rem", cursor: "pointer" }}>
                      Add Note
                    </button>
                  </div>
                </div>

                {/* Recent updates */}
                {t.taskUpdates?.length > 0 && (
                  <div style={{ marginTop: "0.75rem", paddingTop: "0.75rem", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                    <div style={{ fontSize: "0.72rem", fontWeight: 600, color: "var(--text-muted)", marginBottom: "0.4rem" }}>Recent Activity:</div>
                    {t.taskUpdates.map((u: any) => (
                      <div key={u.id} style={{ fontSize: "0.72rem", color: "var(--text-muted)", padding: "0.2rem 0" }}>
                        <strong>{u.user?.fullName}</strong>: {u.action === "status_change" ? `${u.oldValue} → ${u.newValue}` : u.note || u.action} · {new Date(u.createdAt).toLocaleDateString("en-IN")}
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Note/Resolve Modal */}
      {noteModal && (
        <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }} onClick={() => !saving && setNoteModal(null)}>
          <div className="glass-card" style={{ maxWidth: 440, width: "100%", padding: "2rem" }} onClick={e => e.stopPropagation()}>
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.25rem", marginBottom: "1rem" }}>
              {noteModal.reject ? "Reject Task" : noteModal.addNote ? "Add Update Note" : "Resolve Task"}
            </h2>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginBottom: "1rem" }}>{noteModal.trackingId} — {noteModal.title}</p>
            <textarea
              className="input textarea"
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder={noteModal.reject ? "Provide reason for rejection..." : noteModal.addNote ? "Add update notes or observations..." : "Add resolution notes and confirm action taken..."}
              style={{ minHeight: 100, marginBottom: "1rem" }}
            />
            <div style={{ display: "flex", gap: "0.75rem" }}>
              <button className="btn btn-secondary" style={{ flex: 1, justifyContent: "center" }} onClick={() => setNoteModal(null)} disabled={saving}>Cancel</button>
              <button className="btn btn-primary" style={{ flex: 2, justifyContent: "center", background: noteModal.reject ? "#ef4444" : undefined }} disabled={saving}
                onClick={() => noteModal.reject
                  ? updateStatus(noteModal.id, "Rejected", note)
                  : noteModal.addNote
                    ? updateStatus(noteModal.id, noteModal.status, note)
                    : updateStatus(noteModal.id, "Resolved", note)
                }
              >{saving ? "Saving..." : noteModal.reject ? "Reject Task" : noteModal.addNote ? "Save Note" : "Resolve"}</button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
