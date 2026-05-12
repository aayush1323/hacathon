"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/store/authContext";
import { 
  LayoutDashboard, FileText, Activity, MessageSquare, Users, 
  Award, ShieldAlert, User, PieChart, UsersRound, Building2, 
  Bell, Settings, Briefcase 
} from "lucide-react";
const CITIZEN_NAV = [
  { icon: <LayoutDashboard size={18} />, label: "Dashboard",     href: "/dashboard" },
  { icon: <FileText size={18} />, label: "File Complaint", href: "/report" },
  { icon: <Activity size={18} />, label: "Track Issue",   href: "/track" },
  { icon: <MessageSquare size={18} />, label: "AI Assistant",  href: "/chat" },
  { icon: <Users size={18} />, label: "Community",     href: "/community" },
  { icon: <Award size={18} />, label: "Leaderboard",   href: "/leaderboard" },
  { icon: <ShieldAlert size={18} />, label: "Emergency",     href: "/emergency" },
  { icon: <User size={18} />, label: "My Profile",    href: "/profile" },
];

const ADMIN_NAV = [
  { icon: <PieChart size={18} />, label: "Overview",      href: "/admin" },
  { icon: <FileText size={18} />, label: "All Complaints", href: "/admin/complaints" },
  { icon: <Activity size={18} />, label: "Analytics",     href: "/admin/analytics" },
  { icon: <UsersRound size={18} />, label: "Officers",      href: "/admin/officers" },
  { icon: <Building2 size={18} />, label: "Departments",   href: "/admin/departments" },
  { icon: <Bell size={18} />, label: "Alerts",        href: "/admin/alerts" },
  { icon: <Settings size={18} />, label: "Settings",      href: "/admin/settings" },
];

const OFFICER_NAV = [
  { icon: <LayoutDashboard size={18} />, label: "Dashboard",     href: "/officer" },
  { icon: <Briefcase size={18} />, label: "My Tasks",      href: "/officer/tasks" },
  { icon: <ShieldAlert size={18} />, label: "SOS Alerts",    href: "/officer/emergency" },
  { icon: <User size={18} />, label: "Profile",       href: "/officer/profile" },
];

const ROLE_COLOR: Record<string, string> = {
  citizen:    "#818cf8",
  officer:    "#06b6d4",
  admin:      "#f59e0b",
  superadmin: "#ef4444",
};

export default function AppSidebar({ accentColor = "#4f46e5" }: { accentColor?: string }) {
  const pathname = usePathname();
  const router   = useRouter();
  const { user, logout } = useAuth();

  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loggingOut, setLoggingOut]           = useState(false);
  const [collapsed, setCollapsed]             = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    } catch { /* ignore */ }
    await new Promise(r => setTimeout(r, 600));
    logout();
  };

  const roleColor = user ? (ROLE_COLOR[user.role] || "#818cf8") : "#818cf8";
  const w = collapsed ? 72 : 240;
  const currentNav = user?.role === "admin" || user?.role === "superadmin" ? ADMIN_NAV : user?.role === "officer" ? OFFICER_NAV : CITIZEN_NAV;

  return (
    <>
      <aside style={{
        width: w, minHeight: "100vh", background: "var(--bg-secondary)",
        borderRight: "1px solid var(--border-color)",
        position: "fixed", top: 0, left: 0, zIndex: 100,
        display: "flex", flexDirection: "column",
        transition: "width 0.3s cubic-bezier(0.4,0,0.2,1)",
        overflow: "hidden",
      }}>
        {/* Logo row */}
        <div style={{ padding: "1.25rem", display: "flex", alignItems: "center", gap: "0.6rem", borderBottom: "1px solid var(--border-color)", minHeight: 68, flexShrink: 0 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10, flexShrink: 0,
            background: `linear-gradient(135deg,${accentColor},#7c3aed)`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontWeight: 900, color: "white", fontSize: "1rem",
            boxShadow: `0 4px 14px ${accentColor}50`,
          }}>J</div>
          {!collapsed && (
            <span style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.1rem", letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>
              JAN<span style={{ background: "linear-gradient(135deg,#818cf8,#06b6d4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>VAANI</span>
            </span>
          )}
          <button onClick={() => setCollapsed(c => !c)} style={{
            marginLeft: "auto", background: "none", border: "none", cursor: "pointer",
            color: "var(--text-muted)", fontSize: "1rem", padding: "2px", flexShrink: 0,
            transition: "transform 0.3s", transform: collapsed ? "rotate(180deg)" : "rotate(0deg)",
          }} title={collapsed ? "Expand" : "Collapse"}>◀</button>
        </div>

        {/* Nav items */}
        <nav style={{ flex: 1, padding: "0.75rem 0.5rem", display: "flex", flexDirection: "column", gap: "2px", overflowY: "auto" }}>
          {currentNav.map(item => {
            const active = pathname === item.href || (item.href !== "/dashboard" && item.href !== "/admin" && pathname.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href} title={collapsed ? item.label : undefined} style={{
                display: "flex", alignItems: "center", gap: "0.75rem",
                padding: collapsed ? "0.65rem" : "0.65rem 0.875rem",
                justifyContent: collapsed ? "center" : "flex-start",
                borderRadius: 10, textDecoration: "none",
                background: active ? `${accentColor}18` : "transparent",
                color: active ? "#818cf8" : "var(--text-secondary)",
                border: active ? `1px solid ${accentColor}28` : "1px solid transparent",
                fontSize: "0.875rem", fontWeight: active ? 600 : 500,
                transition: "all 0.18s ease", position: "relative", overflow: "hidden",
              }}
                onMouseEnter={e => { if (!active) { (e.currentTarget as HTMLElement).style.background = `${accentColor}0d`; (e.currentTarget as HTMLElement).style.color = "var(--text-primary)"; }}}
                onMouseLeave={e => { if (!active) { (e.currentTarget as HTMLElement).style.background = "transparent"; (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)"; }}}
              >
                {active && <div style={{ position: "absolute", left: 0, top: "20%", bottom: "20%", width: 3, background: `linear-gradient(180deg,${accentColor},#06b6d4)`, borderRadius: "0 3px 3px 0" }} />}
                <span style={{ fontSize: "1rem", flexShrink: 0 }}>{item.icon}</span>
                {!collapsed && <span style={{ whiteSpace: "nowrap" }}>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* User card + logout */}
        <div style={{ borderTop: "1px solid var(--border-color)", padding: "0.75rem 0.5rem" }}>
          {/* User mini card */}
          {user && (
            <Link href="/profile" style={{
              display: "flex", alignItems: "center", gap: "0.6rem",
              padding: collapsed ? "0.65rem" : "0.75rem",
              justifyContent: collapsed ? "center" : "flex-start",
              borderRadius: 10, textDecoration: "none", marginBottom: "0.4rem",
              background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)",
              transition: "all 0.2s",
            }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.08)"}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)"}
            >
              <div style={{
                width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
                background: `linear-gradient(135deg,${roleColor},${roleColor}88)`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "0.9rem", fontWeight: 700, color: "white",
              }}>{user.name.charAt(0)}</div>
              {!collapsed && (
                <div style={{ overflow: "hidden" }}>
                  <div style={{ fontWeight: 700, fontSize: "0.8rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user.name}</div>
                  <div style={{ color: roleColor, fontSize: "0.68rem", fontWeight: 600, textTransform: "capitalize" }}>{user.role}</div>
                </div>
              )}
            </Link>
          )}

          {/* Logout button */}
          <button onClick={() => setShowLogoutModal(true)} title={collapsed ? "Sign Out" : undefined} style={{
            display: "flex", alignItems: "center", gap: "0.75rem",
            padding: collapsed ? "0.65rem" : "0.65rem 0.875rem",
            justifyContent: collapsed ? "center" : "flex-start",
            width: "100%", borderRadius: 10, border: "1px solid rgba(239,68,68,0.18)",
            background: "rgba(239,68,68,0.07)", cursor: "pointer",
            color: "#f87171", fontSize: "0.875rem", fontWeight: 600,
            transition: "all 0.2s",
          }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "rgba(239,68,68,0.14)"; (e.currentTarget as HTMLElement).style.borderColor = "rgba(239,68,68,0.3)"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "rgba(239,68,68,0.07)"; (e.currentTarget as HTMLElement).style.borderColor = "rgba(239,68,68,0.18)"; }}
          >
            <span style={{ fontSize: "1rem", flexShrink: 0 }}>⏻</span>
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Logout confirmation modal */}
      {showLogoutModal && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 1000,
          background: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)",
          display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem",
        }} onClick={() => !loggingOut && setShowLogoutModal(false)}>
          <div className="glass-card animate-scale-in" style={{ maxWidth: 380, width: "100%", padding: "2rem", textAlign: "center" }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}></div>
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.25rem", marginBottom: "0.625rem" }}>Sign Out?</h2>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem", lineHeight: 1.65, marginBottom: "1.75rem" }}>
              You&apos;ll need to sign in again to access your JANVAANI dashboard.
            </p>
            <div style={{ display: "flex", gap: "0.75rem" }}>
              <button onClick={() => setShowLogoutModal(false)} disabled={loggingOut} className="btn btn-secondary" style={{ flex: 1, justifyContent: "center" }}>Cancel</button>
              <button onClick={handleLogout} disabled={loggingOut} style={{
                flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
                padding: "0.625rem 1rem", borderRadius: 10, border: "none", cursor: "pointer",
                background: loggingOut ? "rgba(239,68,68,0.5)" : "linear-gradient(135deg,#ef4444,#dc2626)",
                color: "white", fontWeight: 700, fontSize: "0.9rem",
                boxShadow: "0 4px 15px rgba(239,68,68,0.35)", transition: "all 0.2s",
              }}>
                {loggingOut ? (
                  <><span style={{ width: 16, height: 16, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", animation: "spin-slow 0.7s linear infinite", display: "inline-block" }} /> Signing out…</>
                ) : "⏻ Sign Out"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
