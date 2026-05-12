"use client";
import AppShell from "@/components/AppShell";

export default function AdminSettings() {
  return (
    <AppShell>
      <div style={{ maxWidth: 1200, margin: "0 auto", paddingBottom: "2rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
          <div>
            <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.75rem" }}>Platform Settings</h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>Configure ecosystem preferences</p>
          </div>
          <button className="btn btn-primary btn-sm">Save Changes</button>
        </div>
        <div className="card" style={{ padding: "3rem", textAlign: "center", color: "var(--text-muted)" }}>
          <div style={{ fontSize: "3rem", marginBottom: "1rem" }}></div>
          <h2 style={{ color: "var(--text-primary)", marginBottom: "0.5rem" }}>System Settings</h2>
          <p>Global configurations, SLA defaults, and AI model parameters.</p>
        </div>
      </div>
    </AppShell>
  );
}
