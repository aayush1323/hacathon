"use client";
import { useState } from "react";
import { useAuth } from "@/store/authContext";
import AppShell from "@/components/AppShell";
import { 
  Trophy, Flame, Camera, CheckSquare, Star, Megaphone,
  FileText, CheckCircle, ThumbsUp, Award
} from "lucide-react";

const BADGES = [
  { icon: <Trophy size={28} />, name: "First Report",  earned: true,  desc: "Filed your first complaint" },
  { icon: <Flame size={28} />, name: "On Fire",       earned: true,  desc: "5 complaints in one week" },
  { icon: <Camera size={28} />, name: "Evidence Pro",  earned: true,  desc: "Photo evidence 10 times" },
  { icon: <CheckSquare size={28} />, name: "Problem Solver",earned: false, desc: "10 complaints resolved" },
  { icon: <Star size={28} />, name: "Civic Hero",    earned: false, desc: "50 upvotes received" },
  { icon: <Megaphone size={28} />, name: "Voice of Ward", earned: false, desc: "Top citizen in ward" },
];

const ACTIVITY = [
  { action: "Complaint resolved",   detail: "Pothole on MG Road",         points: "+50", time: "2h ago",   color: "#10b981" },
  { action: "Upvote received",      detail: "Water supply disruption",     points: "+5",  time: "5h ago",   color: "#818cf8" },
  { action: "Complaint submitted",  detail: "Garbage near community park", points: "+20", time: "1d ago",   color: "#06b6d4" },
  { action: "Comment posted",       detail: "Community discussion",        points: "+10", time: "2d ago",   color: "#f59e0b" },
];

const LANGUAGES = ["English","हिंदी (Hindi)","मराठी (Marathi)","বাংলা (Bengali)","தமிழ் (Tamil)","Hinglish"];
const STATES    = ["Maharashtra","Delhi","Karnataka","Tamil Nadu","Gujarat","Rajasthan","Uttar Pradesh","West Bengal","Other"];

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [saving, setSaving]       = useState(false);
  const [saved, setSaved]         = useState(false);
  const [changingPw, setChangingPw] = useState(false);
  const [pwDone, setPwDone]       = useState(false);

  const [form, setForm] = useState({
    name:     user?.name || "",
    phone:    "9876543210",
    ward:     user?.ward || "",
    state:    "Maharashtra",
    language: user?.preferredLanguage || "English",
    bio:      "Civic-minded citizen committed to building a better Pune. ",
  });

  const [pwForm, setPwForm] = useState({ current: "", newPw: "", confirm: "" });
  const [notifs, setNotifs] = useState({ email: true, sms: true, push: true, updates: false });

  const upd = (f: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(prev => ({ ...prev, [f]: e.target.value }));

  const handleSave = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 1200));
    updateUser({ name: form.name });
    setSaving(false); setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handlePwChange = async () => {
    setChangingPw(true);
    await new Promise(r => setTimeout(r, 1200));
    setChangingPw(false); setPwDone(true);
    setTimeout(() => setPwDone(false), 3000);
    setPwForm({ current: "", newPw: "", confirm: "" });
  };

  if (!user) return null;

  const TABS = ["overview", "edit profile", "security", "notifications"];

  return (
    <AppShell>
      {/* Profile header */}
      <div style={{
        background: "linear-gradient(135deg, rgba(79,70,229,0.12), rgba(124,58,237,0.08), rgba(6,182,212,0.06))",
        border: "1px solid rgba(79,70,229,0.18)", borderRadius: 20,
        padding: "2rem", marginBottom: "1.75rem", position: "relative", overflow: "hidden",
      }}>
        <div style={{ position: "absolute", width: 300, height: 300, background: "rgba(79,70,229,0.08)", borderRadius: "50%", filter: "blur(60px)", top: -80, right: -60 }} />
        <div style={{ display: "flex", alignItems: "center", gap: "1.5rem", position: "relative", zIndex: 1, flexWrap: "wrap" }}>
          {/* Avatar */}
          <div style={{ position: "relative" }}>
            <div style={{
              width: 80, height: 80, borderRadius: "50%",
              background: "linear-gradient(135deg,#4f46e5,#7c3aed)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "2rem", fontWeight: 900, color: "white",
              boxShadow: "0 8px 24px rgba(79,70,229,0.45)",
              border: "3px solid rgba(79,70,229,0.4)",
            }}>{user.name.charAt(0)}</div>
            <div style={{ position: "absolute", bottom: 2, right: 2, width: 18, height: 18, background: "#10b981", borderRadius: "50%", border: "2px solid var(--bg-primary)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.55rem" }}></div>
          </div>

          {/* Info */}
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap", marginBottom: "0.4rem" }}>
              <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.5rem" }}>{user.name}</h1>
              <span className="badge badge-primary" style={{ textTransform: "capitalize" }}>{user.role}</span>
              <span className="badge badge-warning">{user.badge || "Silver"}</span>
            </div>
            <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", color: "var(--text-secondary)", fontSize: "0.82rem" }}>
              <span> {user.ward || "Ward 14, Pune"}</span>
              <span> Joined May 2026</span>
              <span> {user.preferredLanguage || "English"}</span>
            </div>
          </div>

          {/* Points */}
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: "2.25rem", background: "linear-gradient(135deg,#f59e0b,#f97316)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
              {(user.points || 1240).toLocaleString()}
            </div>
            <div style={{ color: "var(--text-muted)", fontSize: "0.75rem", fontWeight: 600 }}>CIVIC POINTS</div>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "1rem", marginBottom: "1.75rem" }}>
        {[
          { label: "Filed",       value: "12", icon: <FileText size={24} />, color: "#818cf8" },
          { label: "Resolved",    value: "7",  icon: <CheckCircle size={24} />, color: "#10b981" },
          { label: "Upvotes",     value: "47", icon: <ThumbsUp size={24} />, color: "#06b6d4" },
          { label: "Civic Rank",  value: "#4", icon: <Award size={24} />, color: "#f59e0b" },
        ].map(s => (
          <div key={s.label} className="card-stat" style={{ padding: "1.1rem", textAlign: "center" }}>
            <div style={{ fontSize: "1.5rem", marginBottom: "0.4rem" }}>{s.icon}</div>
            <div style={{ fontSize: "1.75rem", fontWeight: 900, fontFamily: "var(--font-display)", color: s.color }}>{s.value}</div>
            <div style={{ color: "var(--text-muted)", fontSize: "0.75rem" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "0.4rem", marginBottom: "1.5rem", borderBottom: "1px solid var(--border-color)", paddingBottom: "0.75rem" }}>
        {TABS.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} style={{
            padding: "0.4rem 1rem", borderRadius: 8, border: "none", cursor: "pointer",
            fontSize: "0.82rem", fontWeight: 600, textTransform: "capitalize",
            background: activeTab === tab ? "rgba(79,70,229,0.18)" : "transparent",
            color: activeTab === tab ? "#818cf8" : "var(--text-muted)", transition: "all 0.2s",
          }}>{tab}</button>
        ))}
      </div>

      {/* ── OVERVIEW TAB */}
      {activeTab === "overview" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: "1.25rem" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            {/* Badges */}
            <div className="card" style={{ padding: "1.5rem" }}>
              <h3 style={{ fontWeight: 700, marginBottom: "1.1rem", fontSize: "0.95rem" }}> Achievements</h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "0.75rem" }}>
                {BADGES.map(b => (
                  <div key={b.name} style={{
                    padding: "1rem", borderRadius: 12, textAlign: "center",
                    background: b.earned ? "rgba(79,70,229,0.1)" : "rgba(255,255,255,0.02)",
                    border: `1px solid ${b.earned ? "rgba(79,70,229,0.25)" : "rgba(255,255,255,0.06)"}`,
                    opacity: b.earned ? 1 : 0.45, transition: "all 0.2s",
                  }}>
                    <div style={{ fontSize: "1.75rem", marginBottom: "0.4rem", filter: b.earned ? "none" : "grayscale(1)" }}>{b.icon}</div>
                    <div style={{ fontWeight: 700, fontSize: "0.78rem", marginBottom: "0.2rem" }}>{b.name}</div>
                    <div style={{ color: "var(--text-muted)", fontSize: "0.68rem" }}>{b.desc}</div>
                    {b.earned && <span className="badge badge-success" style={{ marginTop: "0.4rem", fontSize: "0.6rem" }}>Earned</span>}
                  </div>
                ))}
              </div>
            </div>

            {/* Activity log */}
            <div className="card" style={{ padding: "1.5rem" }}>
              <h3 style={{ fontWeight: 700, marginBottom: "1.1rem", fontSize: "0.95rem" }}> Recent Activity</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {ACTIVITY.map((a, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: "0.875rem", padding: "0.75rem", borderRadius: 10, background: "rgba(255,255,255,0.025)" }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: `${a.color}18`, border: `1px solid ${a.color}30`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1rem" }}></div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: "0.82rem" }}>{a.action}</div>
                      <div style={{ color: "var(--text-muted)", fontSize: "0.72rem" }}>{a.detail}</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ color: a.color, fontWeight: 700, fontSize: "0.85rem" }}>{a.points}</div>
                      <div style={{ color: "var(--text-muted)", fontSize: "0.68rem" }}>{a.time}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Quick info */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            <div className="card" style={{ padding: "1.5rem" }}>
              <h3 style={{ fontWeight: 700, marginBottom: "1rem", fontSize: "0.95rem" }}> Quick Info</h3>
              {[
                { label: "Full Name",  value: user.name },
                { label: "Email",      value: user.email },
                { label: "Phone",      value: "+91 9876543210" },
                { label: "Ward",       value: user.ward || "Ward 14, Pune" },
                { label: "Role",       value: user.role.charAt(0).toUpperCase() + user.role.slice(1) },
                { label: "Language",   value: user.preferredLanguage || "English" },
              ].map(r => (
                <div key={r.label} style={{ display: "flex", gap: "0.75rem", padding: "0.625rem 0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                  <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", fontWeight: 600, minWidth: 90 }}>{r.label}</span>
                  <span style={{ fontSize: "0.82rem", flex: 1 }}>{r.value}</span>
                </div>
              ))}
              <button onClick={() => setActiveTab("edit profile")} className="btn btn-secondary btn-sm" style={{ width: "100%", justifyContent: "center", marginTop: "1rem" }}> Edit Profile</button>
            </div>

            <div style={{ padding: "1.25rem", background: "rgba(79,70,229,0.06)", border: "1px solid rgba(79,70,229,0.18)", borderRadius: 14 }}>
              <h3 style={{ fontWeight: 700, marginBottom: "0.75rem", fontSize: "0.9rem" }}> Civic Score</h3>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.875rem" }}>
                <div style={{ fontSize: "2.5rem", fontWeight: 900, fontFamily: "var(--font-display)", color: "#f59e0b" }}>72</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: "0.82rem" }}>Silver Citizen</div>
                  <div style={{ color: "var(--text-muted)", fontSize: "0.72rem" }}>28 more pts to Gold</div>
                </div>
              </div>
              <div className="progress-bar"><div className="progress-fill" style={{ width: "72%" }} /></div>
            </div>
          </div>
        </div>
      )}

      {/* ── EDIT PROFILE TAB */}
      {activeTab === "edit profile" && (
        <div className="card" style={{ padding: "1.75rem", maxWidth: 600 }}>
          <h3 style={{ fontWeight: 700, marginBottom: "1.5rem" }}> Edit Profile</h3>
          {saved && <div style={{ padding: "0.75rem 1rem", borderRadius: 10, background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.25)", color: "#34d399", marginBottom: "1.25rem", fontSize: "0.875rem" }}> Profile saved successfully!</div>}
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div><label className="label">Full Name</label><input className="input" value={form.name} onChange={upd("name")} /></div>
            <div><label className="label">Phone Number</label><input className="input" value={form.phone} onChange={upd("phone")} /></div>
            <div><label className="label">Bio</label><textarea className="input textarea" value={form.bio} onChange={upd("bio")} style={{ minHeight: 80 }} /></div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div><label className="label">State</label>
                <select className="select" value={form.state} onChange={upd("state")}>{STATES.map(s => <option key={s}>{s}</option>)}</select>
              </div>
              <div><label className="label">Ward / Area</label><input className="input" value={form.ward} onChange={upd("ward")} /></div>
            </div>
            <div><label className="label">Preferred Language</label>
              <select className="select" value={form.language} onChange={upd("language")}>{LANGUAGES.map(l => <option key={l}>{l}</option>)}</select>
            </div>
            <button onClick={handleSave} disabled={saving} className="btn btn-primary" style={{ alignSelf: "flex-start" }}>
              {saving ? (
                <><span style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", animation: "spin-slow 0.7s linear infinite", display: "inline-block" }} /> Saving…</>
              ) : " Save Changes"}
            </button>
          </div>
        </div>
      )}

      {/* ── SECURITY TAB */}
      {activeTab === "security" && (
        <div className="card" style={{ padding: "1.75rem", maxWidth: 500 }}>
          <h3 style={{ fontWeight: 700, marginBottom: "1.5rem" }}> Change Password</h3>
          {pwDone && <div style={{ padding: "0.75rem 1rem", borderRadius: 10, background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.25)", color: "#34d399", marginBottom: "1.25rem", fontSize: "0.875rem" }}> Password changed successfully!</div>}
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {[
              { label: "Current Password", key: "current", placeholder: "Enter current password" },
              { label: "New Password",     key: "newPw",   placeholder: "Min 8 chars, uppercase, number…" },
              { label: "Confirm Password", key: "confirm", placeholder: "Repeat new password" },
            ].map(f => (
              <div key={f.key}>
                <label className="label">{f.label}</label>
                <input className="input" type="password" placeholder={f.placeholder}
                  value={pwForm[f.key as keyof typeof pwForm]}
                  onChange={e => setPwForm(prev => ({ ...prev, [f.key]: e.target.value }))} />
              </div>
            ))}
            <button onClick={handlePwChange} disabled={changingPw || !pwForm.current || !pwForm.newPw || pwForm.newPw !== pwForm.confirm} className="btn btn-primary" style={{ alignSelf: "flex-start", opacity: (!pwForm.current || pwForm.newPw !== pwForm.confirm) ? 0.5 : 1 }}>
              {changingPw ? "Updating…" : " Update Password"}
            </button>
            <div style={{ padding: "0.875rem", borderRadius: 10, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", fontSize: "0.8rem", color: "var(--text-muted)" }}>
               Last sign-in: Today · Session secured with JWT + HTTP-only cookies
            </div>
          </div>
        </div>
      )}

      {/* ── NOTIFICATIONS TAB */}
      {activeTab === "notifications" && (
        <div className="card" style={{ padding: "1.75rem", maxWidth: 500 }}>
          <h3 style={{ fontWeight: 700, marginBottom: "1.5rem" }}> Notification Preferences</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {[
              { key: "email",   label: "Email Notifications",  desc: "Receive status updates via email" },
              { key: "sms",     label: "SMS Alerts",           desc: "Get SMS for high-priority issues" },
              { key: "push",    label: "Push Notifications",   desc: "Browser push for real-time updates" },
              { key: "updates", label: "Platform Updates",     desc: "Feature announcements and news" },
            ].map(n => (
              <div key={n.key} style={{ display: "flex", alignItems: "center", gap: "1rem", padding: "1rem", background: "rgba(255,255,255,0.03)", borderRadius: 10, border: "1px solid rgba(255,255,255,0.07)" }}>
                <button onClick={() => setNotifs(prev => ({ ...prev, [n.key]: !prev[n.key as keyof typeof notifs] }))} style={{
                  width: 44, height: 24, borderRadius: 12, border: "none", cursor: "pointer",
                  background: notifs[n.key as keyof typeof notifs] ? "linear-gradient(135deg,#4f46e5,#7c3aed)" : "rgba(255,255,255,0.12)",
                  position: "relative", flexShrink: 0, transition: "all 0.3s",
                }}>
                  <div style={{ width: 18, height: 18, borderRadius: "50%", background: "white", position: "absolute", top: 3, left: notifs[n.key as keyof typeof notifs] ? 23 : 3, transition: "left 0.3s" }} />
                </button>
                <div>
                  <div style={{ fontWeight: 600, fontSize: "0.875rem" }}>{n.label}</div>
                  <div style={{ color: "var(--text-muted)", fontSize: "0.75rem" }}>{n.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </AppShell>
  );
}
