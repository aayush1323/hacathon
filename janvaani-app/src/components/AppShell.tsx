"use client";
import { usePathname } from "next/navigation";
import { useAuth } from "@/store/authContext";
import AppSidebar from "@/components/AppSidebar";

const ADMIN_ACCENT = "#ef4444";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const pathname  = usePathname();
  const isAdmin   = pathname.startsWith("/admin");
  const accent    = isAdmin ? ADMIN_ACCENT : "#4f46e5";

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--bg-primary)" }}>
      <AppSidebar accentColor={accent} />
      {/* Dynamic margin matches sidebar width; sidebar collapses to 72px */}
      <main style={{ marginLeft: 240, flex: 1, minHeight: "100vh", transition: "margin-left 0.3s" }}>
        {/* Top bar */}
        <div style={{
          position: "sticky", top: 0, zIndex: 50, height: 56,
          background: "rgba(8,11,20,0.85)", backdropFilter: "blur(20px)",
          borderBottom: "1px solid var(--border-color)",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "0 1.5rem",
        }}>
          {/* Search */}
          <div style={{ position: "relative", maxWidth: 360, flex: 1 }}>
            <span style={{ position: "absolute", left: "0.75rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", fontSize: "0.875rem" }}></span>
            <input placeholder="Search complaints, issues, wards…" style={{
              width: "100%", padding: "0.5rem 0.875rem 0.5rem 2.25rem",
              background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 8, color: "var(--text-primary)", fontSize: "0.8rem", outline: "none",
            }} />
          </div>

          {/* Right actions */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            {/* Quick AI */}
            <a href="/chat" style={{
              display: "flex", alignItems: "center", gap: "0.4rem",
              padding: "0.4rem 0.875rem", borderRadius: 8,
              background: "rgba(79,70,229,0.12)", border: "1px solid rgba(79,70,229,0.25)",
              color: "#818cf8", fontSize: "0.78rem", fontWeight: 600, textDecoration: "none",
              transition: "all 0.2s",
            }}> SamvadAI</a>

            {/* Notifications */}
            <button style={{
              position: "relative", width: 36, height: 36, borderRadius: 8,
              background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
              cursor: "pointer", color: "var(--text-secondary)", fontSize: "1rem",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              
              <span style={{ position: "absolute", top: 6, right: 6, width: 7, height: 7, background: "#ef4444", borderRadius: "50%", border: "1.5px solid var(--bg-primary)" }} />
            </button>

            {/* Avatar */}
            {user && (
              <a href="/profile" style={{
                width: 36, height: 36, borderRadius: "50%",
                background: "linear-gradient(135deg,#4f46e5,#7c3aed)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "0.9rem", fontWeight: 700, color: "white",
                textDecoration: "none", boxShadow: "0 4px 12px rgba(79,70,229,0.35)",
              }}>{user.name.charAt(0)}</a>
            )}
          </div>
        </div>

        {/* Page content */}
        <div style={{ padding: "2rem" }}>
          {children}
        </div>
      </main>
    </div>
  );
}
