"use client";
import { useAuth } from "@/store/authContext";
import AppShell from "@/components/AppShell";

export default function OfficerProfile() {
  const { user } = useAuth();

  if (!user) return <AppShell><div className="skeleton" style={{ height: 300, borderRadius: 14 }} /></AppShell>;

  return (
    <AppShell>
      <div style={{ maxWidth: 600, margin: "0 auto", paddingBottom: "2rem" }}>
        <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.75rem", marginBottom: "2rem" }}>Profile</h1>
        <div className="card" style={{ padding: "2rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "2rem" }}>
            <div style={{ width: 56, height: 56, borderRadius: "50%", background: "linear-gradient(135deg,#06b6d4,#0891b2)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 800, fontSize: "1.4rem" }}>{user.name.charAt(0)}</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: "1.15rem" }}>{user.name}</div>
              <div style={{ color: "#06b6d4", fontSize: "0.82rem", fontWeight: 600, textTransform: "capitalize" }}>{user.role}</div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {[
              { label: "Email", value: user.email },
              { label: "Ward", value: user.ward || "—" },
              { label: "City", value: user.city || "Pune" },
            ].map(f => (
              <div key={f.label} style={{ display: "flex", justifyContent: "space-between", padding: "0.75rem 0", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>{f.label}</span>
                <span style={{ fontWeight: 600, fontSize: "0.85rem" }}>{f.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
