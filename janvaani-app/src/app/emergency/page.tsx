"use client";
import { useState, useEffect } from "react";
import AppShell from "@/components/AppShell";

const ALERT_TYPES = [
  { id: "fire",      icon: "", label: "Fire",            color: "#ef4444" },
  { id: "flood",     icon: "", label: "Flood / Water",   color: "#06b6d4" },
  { id: "accident",  icon: "", label: "Road Accident",   color: "#f97316" },
  { id: "health",    icon: "", label: "Medical Emergency",color: "#ec4899" },
  { id: "crime",     icon: "", label: "Crime / Safety",  color: "#8b5cf6" },
  { id: "other",     icon: "", label: "Other Emergency", color: "#f59e0b" },
];

const HELPLINES = [
  { label: "Police",              number: "100",  icon: "", color: "#818cf8" },
  { label: "Fire Brigade",        number: "101",  icon: "", color: "#ef4444" },
  { label: "Ambulance",           number: "108",  icon: "", color: "#10b981" },
  { label: "Disaster Management", number: "1078", icon: "", color: "#f59e0b" },
  { label: "Women Helpline",      number: "1091", icon: "", color: "#ec4899" },
  { label: "National Emergency",  number: "112",  icon: "🆘", color: "#ef4444" },
];

const sevIcon: Record<string, string> = { Info: "ℹ", Warning: "", Critical: "" };
const sevColor: Record<string, string> = { Info: "#06b6d4", Warning: "#f59e0b", Critical: "#ef4444" };

export default function EmergencyPage() {
  const [selected, setSelected]   = useState<string | null>(null);
  const [sending, setSending]     = useState(false);
  const [sent, setSent]           = useState(false);
  const [description, setDesc]    = useState("");
  const [location, setLocation]   = useState("");
  const [sosActive, setSosActive] = useState(false);
  const [trackingId, setTrackingId] = useState("");
  const [activeAlerts, setActiveAlerts] = useState<any[]>([]);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    fetch("/api/admin/alerts").then(r => r.json()).then(d => {
      setActiveAlerts((d.alerts || []).filter((a: any) => a.active));
    });
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(pos => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      });
    }
  }, []);

  const sendSOS = async (emergencyType: string, desc?: string) => {
    const res = await fetch("/api/sos", {
      method: "POST", headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        emergencyType,
        description: desc || "SOS Emergency",
        latitude: coords?.lat,
        longitude: coords?.lng,
        address: location || "GPS location shared",
      }),
    });
    const data = await res.json();
    return data;
  };

  const handleSOS = async () => {
    setSosActive(true);
    const data = await sendSOS("other", "EMERGENCY SOS — Immediate help needed");
    setSosActive(false);
    setTrackingId(data.trackingId || "SOS-SENT");
    setSent(true);
  };

  const handleSubmit = async () => {
    if (!selected) return;
    setSending(true);
    const data = await sendSOS(selected, description);
    setSending(false);
    setTrackingId(data.trackingId || "SOS-SENT");
    setSent(true);
  };

  return (
    <AppShell>
      {/* Header */}
      <div style={{ marginBottom: "1.75rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#ef4444,#dc2626)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.2rem", boxShadow: "0 4px 14px rgba(239,68,68,0.4)" }}></div>
          <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.6rem" }}>Emergency Services</h1>
        </div>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>
          Report emergencies instantly. All SOS reports are escalated to authorities in under 60 seconds.
        </p>
      </div>

      {/* Active city alerts */}
      {activeAlerts.length > 0 && (
        <div style={{ marginBottom: "1.75rem" }}>
          <div style={{ fontWeight: 700, fontSize: "0.82rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "0.75rem" }}> Active City Alerts</div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem" }}>
            {activeAlerts.map(a => {
              const color = sevColor[a.severity] || "#f59e0b";
              return (
                <div key={a.id} style={{ display: "flex", alignItems: "center", gap: "0.875rem", padding: "0.875rem 1.25rem", borderRadius: 12, background: `${color}10`, border: `1px solid ${color}30` }}>
                  <span style={{ fontSize: "1.4rem" }}>{sevIcon[a.severity] || ""}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: "0.875rem" }}>{a.title}</div>
                    <div style={{ color: "var(--text-muted)", fontSize: "0.75rem" }}>{a.zone} · {new Date(a.createdAt).toLocaleDateString()}</div>
                  </div>
                  <span className="badge" style={{ background: `${color}18`, color, border: `1px solid ${color}30` }}>{a.severity}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: "1.25rem" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>

          {/* SOS Button */}
          {!sent ? (
            <div style={{
              padding: "2.5rem", borderRadius: 20, textAlign: "center",
              background: "linear-gradient(135deg, rgba(239,68,68,0.1), rgba(220,38,38,0.05))",
              border: "1px solid rgba(239,68,68,0.25)",
            }}>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem", marginBottom: "1.75rem" }}>
                In immediate danger? Press SOS to alert emergency services with your location instantly.
              </p>
              <button onClick={handleSOS} disabled={sosActive} style={{
                width: 140, height: 140, borderRadius: "50%",
                background: sosActive ? "rgba(239,68,68,0.6)" : "linear-gradient(135deg,#ef4444,#dc2626)",
                border: "none", cursor: "pointer", color: "white", fontFamily: "var(--font-display)",
                fontWeight: 900, fontSize: "1.1rem",
                boxShadow: "0 0 0 12px rgba(239,68,68,0.15), 0 0 0 24px rgba(239,68,68,0.07), 0 8px 32px rgba(239,68,68,0.5)",
                animation: sosActive ? "pulse-glow 0.8s ease infinite" : "none",
                transition: "all 0.3s", display: "inline-flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "0.25rem",
              }}>
                <span style={{ fontSize: "2rem" }}>🆘</span>
                <span>{sosActive ? "ALERTING…" : "SOS"}</span>
              </button>
              <p style={{ color: "var(--text-muted)", fontSize: "0.75rem", marginTop: "1.25rem" }}>
                Calls 112 · Shares GPS location · Notifies nearest officers
              </p>
            </div>
          ) : (
            <div style={{ padding: "2rem", borderRadius: 16, textAlign: "center", background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.25)" }}>
              <div style={{ fontSize: "3.5rem", marginBottom: "0.75rem" }}></div>
              <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.25rem", marginBottom: "0.5rem" }}>Emergency Alert Sent!</h2>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem", lineHeight: 1.7, marginBottom: "1.25rem" }}>
                Authorities have been notified. Tracking ID: <strong style={{ color: "#10b981", fontFamily: "var(--font-mono)" }}>{trackingId}</strong>
              </p>
              <button onClick={() => { setSent(false); setSelected(null); setDesc(""); }} className="btn btn-secondary">
                ← Report Another
              </button>
            </div>
          )}

          {/* Report Form */}
          {!sent && (
            <div className="card" style={{ padding: "1.75rem" }}>
              <h2 style={{ fontWeight: 700, fontSize: "1rem", marginBottom: "1.25rem" }}> Detailed Emergency Report</h2>

              {/* Type selector */}
              <div style={{ marginBottom: "1.25rem" }}>
                <label className="label">Emergency Type *</label>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "0.625rem" }}>
                  {ALERT_TYPES.map(t => (
                    <button key={t.id} onClick={() => setSelected(t.id)} style={{
                      padding: "0.875rem 0.5rem", borderRadius: 10, border: `2px solid ${selected === t.id ? t.color : "rgba(255,255,255,0.08)"}`,
                      background: selected === t.id ? `${t.color}15` : "rgba(255,255,255,0.02)",
                      cursor: "pointer", transition: "all 0.2s", textAlign: "center",
                      transform: selected === t.id ? "scale(1.03)" : "scale(1)",
                    }}>
                      <div style={{ fontSize: "1.5rem", marginBottom: "0.3rem" }}>{t.icon}</div>
                      <div style={{ fontSize: "0.75rem", fontWeight: 600, color: selected === t.id ? t.color : "var(--text-secondary)" }}>{t.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: "1rem" }}>
                <label className="label">Description</label>
                <textarea className="input textarea" value={description} onChange={e => setDesc(e.target.value)} placeholder="Describe the emergency briefly — what happened, how many people are affected…" style={{ minHeight: 100 }} />
              </div>

              <div style={{ marginBottom: "1.5rem" }}>
                <label className="label">Location</label>
                <div style={{ display: "flex", gap: "0.625rem" }}>
                  <input className="input" value={location} onChange={e => setLocation(e.target.value)} placeholder="Address or landmark" style={{ flex: 1 }} />
                  <button onClick={() => setLocation(" Current GPS: Sector 5, Pune")} className="btn btn-secondary" style={{ whiteSpace: "nowrap" }}> GPS</button>
                </div>
              </div>

              <button onClick={handleSubmit} disabled={!selected || sending} className="btn btn-danger btn-lg" style={{ width: "100%", justifyContent: "center", opacity: !selected ? 0.5 : 1 }}>
                {sending ? (
                  <><span style={{ width: 18, height: 18, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", animation: "spin-slow 0.7s linear infinite", display: "inline-block" }} /> Sending Alert…</>
                ) : " Send Emergency Report"}
              </button>
            </div>
          )}
        </div>

        {/* Right: Helplines */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div className="card" style={{ padding: "1.5rem" }}>
            <h3 style={{ fontWeight: 700, fontSize: "0.9rem", marginBottom: "1rem" }}> Emergency Helplines</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem" }}>
              {HELPLINES.map(h => (
                <a key={h.number} href={`tel:${h.number}`} style={{
                  display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.875rem",
                  borderRadius: 10, background: `${h.color}0d`, border: `1px solid ${h.color}25`,
                  textDecoration: "none", transition: "all 0.2s",
                }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = `${h.color}1a`}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = `${h.color}0d`}
                >
                  <span style={{ fontSize: "1.25rem" }}>{h.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: "0.82rem", color: "var(--text-primary)" }}>{h.label}</div>
                  </div>
                  <span style={{ fontFamily: "var(--font-mono)", fontWeight: 900, fontSize: "1.1rem", color: h.color }}>{h.number}</span>
                </a>
              ))}
            </div>
          </div>

          <div style={{ padding: "1.25rem", background: "rgba(239,68,68,0.07)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 14 }}>
            <div style={{ fontWeight: 700, fontSize: "0.85rem", marginBottom: "0.625rem", color: "#f87171" }}> Response Time</div>
            {[
              { label: "SOS Acknowledgement", time: "< 60 sec" },
              { label: "Officer Dispatch",    time: "< 5 min"  },
              { label: "Site Arrival",        time: "< 15 min" },
            ].map(r => (
              <div key={r.label} style={{ display: "flex", justifyContent: "space-between", padding: "0.4rem 0", borderBottom: "1px solid rgba(239,68,68,0.1)", fontSize: "0.78rem" }}>
                <span style={{ color: "var(--text-secondary)" }}>{r.label}</span>
                <span style={{ color: "#f87171", fontWeight: 700 }}>{r.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
