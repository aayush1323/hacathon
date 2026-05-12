"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/store/authContext";
import AppShell from "@/components/AppShell";

const QUICK_ACTIONS = [
  { icon: "", label: "File Complaint", href: "/report",      color: "#4f46e5" },
  { icon: "", label: "Track Issue",   href: "/track",       color: "#06b6d4" },
  { icon: "", label: "AI Assistant",  href: "/chat",        color: "#7c3aed" },
  { icon: "", label: "Emergency SOS", href: "/emergency",   color: "#ef4444" },
  { icon: "", label: "Leaderboard",   href: "/leaderboard", color: "#f59e0b" },
  { icon: "", label: "Community",     href: "/community",   color: "#10b981" },
];

const MY_COMPLAINTS = [
  { id: "JV-A1B2C3D4", title: "Pothole on MG Road near Sector 5", category: "Infrastructure", urgency: "High",   status: "In Progress", date: "2026-05-09", progress: 65 },
  { id: "JV-E5F6G7H8", title: "Street light not working since 3 days", category: "Electricity", urgency: "Medium", status: "Assigned",    date: "2026-05-10", progress: 30 },
  { id: "JV-I9J0K1L2", title: "Garbage pile near community park",  category: "Sanitation",     urgency: "Medium", status: "Pending",     date: "2026-05-11", progress: 10 },
  { id: "JV-M3N4O5P6", title: "Water supply disruption for 2 days", category: "Water",         urgency: "High",   status: "Resolved",    date: "2026-05-07", progress: 100 },
];

const statusColor: Record<string, string> = { "Pending":"#f59e0b","Assigned":"#06b6d4","In Progress":"#818cf8","Resolved":"#10b981" };
const urgencyColor: Record<string, string> = { "Low":"#10b981","Medium":"#f59e0b","High":"#f97316","Critical":"#ef4444" };

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function CitizenDashboard() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    if (!isLoading && !user) router.push("/login");
  }, [user, isLoading, router]);

  if (isLoading || !user) {
    return (
      <AppShell>
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 80, borderRadius: 12 }} />)}
        </div>
      </AppShell>
    );
  }

  const filtered = activeTab === "all" ? MY_COMPLAINTS : MY_COMPLAINTS.filter(c => c.status.toLowerCase() === activeTab);
  const firstName = user.name.split(" ")[0];

  return (
    <AppShell>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "2rem" }}>
        <div>
          <div style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginBottom: "0.2rem" }}>
            {getGreeting()}, 
          </div>
          <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.75rem", letterSpacing: "-0.02em" }}>
            {firstName}
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem", marginTop: "0.25rem" }}>
            {user.ward || "Citizen"} · {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
          </p>
        </div>
        <Link href="/report" className="btn btn-primary">+ New Complaint</Link>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "1rem", marginBottom: "2rem" }}>
        {[
          { label: "Total Filed",  value: "12",    icon: "", color: "#818cf8", delta: "+3 this month" },
          { label: "In Progress",  value: "4",     icon: "", color: "#06b6d4", delta: "2 near SLA"     },
          { label: "Resolved",     value: "7",     icon: "", color: "#10b981", delta: "94% success"    },
          { label: "Civic Points", value: user.points?.toLocaleString() || "0", icon: "", color: "#f59e0b", delta: "+80 this week" },
        ].map(s => (
          <div key={s.label} className="card-stat">
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.75rem" }}>
              <span style={{ fontSize: "1.4rem" }}>{s.icon}</span>
              <span style={{ color: "#10b981", fontSize: "0.72rem", fontWeight: 600 }}>{s.delta}</span>
            </div>
            <div style={{ fontSize: "2rem", fontWeight: 900, fontFamily: "var(--font-display)", color: s.color }}>{s.value}</div>
            <div style={{ color: "var(--text-secondary)", fontSize: "0.78rem", marginTop: "0.2rem" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontWeight: 700, marginBottom: "0.875rem", fontSize: "0.95rem" }}>Quick Actions</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: "0.75rem" }}>
          {QUICK_ACTIONS.map(a => (
            <Link key={a.href} href={a.href} style={{
              display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem",
              padding: "1rem 0.5rem", borderRadius: 12, textDecoration: "none",
              background: `${a.color}10`, border: `1px solid ${a.color}25`,
              transition: "all 0.2s", color: "var(--text-primary)",
            }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = "translateY(-3px)"; (e.currentTarget as HTMLElement).style.boxShadow = `0 8px 24px ${a.color}25`; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = ""; (e.currentTarget as HTMLElement).style.boxShadow = ""; }}
            >
              <span style={{ fontSize: "1.4rem" }}>{a.icon}</span>
              <span style={{ fontSize: "0.7rem", fontWeight: 600, color: "var(--text-secondary)", textAlign: "center" }}>{a.label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Complaints table */}
      <div className="card" style={{ padding: "1.5rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
          <h2 style={{ fontWeight: 700, fontSize: "0.95rem" }}>My Complaints</h2>
          <div style={{ display: "flex", gap: "0.4rem" }}>
            {["all","pending","in progress","resolved"].map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)} style={{
                padding: "0.3rem 0.65rem", borderRadius: 8, border: "none", cursor: "pointer",
                fontSize: "0.75rem", fontWeight: 600, textTransform: "capitalize",
                background: activeTab === tab ? "rgba(79,70,229,0.2)" : "rgba(255,255,255,0.04)",
                color: activeTab === tab ? "#818cf8" : "var(--text-muted)", transition: "all 0.2s",
              }}>{tab}</button>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem" }}>
          {filtered.map(c => (
            <Link key={c.id} href={`/track`} style={{
              display: "block", padding: "1.1rem 1.25rem", borderRadius: 12, textDecoration: "none",
              background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.06)",
              transition: "all 0.2s",
            }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(79,70,229,0.3)"; (e.currentTarget as HTMLElement).style.background = "rgba(79,70,229,0.04)"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.06)"; (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.025)"; }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.625rem" }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: "0.875rem", marginBottom: "0.2rem" }}>{c.title}</div>
                  <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem", color: "var(--text-muted)" }}>{c.id}</span>
                    <span style={{ color: "var(--text-muted)" }}>·</span>
                    <span style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>{c.date}</span>
                    <span style={{ fontSize: "0.72rem", color: urgencyColor[c.urgency], fontWeight: 600 }}>● {c.urgency}</span>
                  </div>
                </div>
                <span className="badge" style={{ background: `${statusColor[c.status]}18`, color: statusColor[c.status], border: `1px solid ${statusColor[c.status]}30` }}>{c.status}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <div className="progress-bar" style={{ flex: 1 }}>
                  <div className="progress-fill" style={{ width: `${c.progress}%`, background: statusColor[c.status] }} />
                </div>
                <span style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>{c.progress}%</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
