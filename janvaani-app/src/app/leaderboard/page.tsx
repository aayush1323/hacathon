"use client";
import Link from "next/link";
import AppShell from "@/components/AppShell";

const LEADERS = [
  { rank: 1, name: "Priya Sharma", ward: "Ward 7", points: 4820, complaints: 38, resolved: 35, badge: " Gold", badgeColor: "#f59e0b", avatar: "" },
  { rank: 2, name: "Amit Kumar", ward: "Ward 3", points: 3960, complaints: 29, resolved: 27, badge: " Silver", badgeColor: "#9ca3af", avatar: "" },
  { rank: 3, name: "Sunita Rao", ward: "Ward 12", points: 3450, complaints: 24, resolved: 22, badge: " Bronze", badgeColor: "#b45309", avatar: "" },
  { rank: 4, name: "Rahul Sharma", ward: "Ward 14", points: 1240, complaints: 12, resolved: 7, badge: " Active", badgeColor: "#818cf8", avatar: "" },
  { rank: 5, name: "Meera Nair", ward: "Ward 9", points: 980, complaints: 9, resolved: 8, badge: " Active", badgeColor: "#818cf8", avatar: "" },
  { rank: 6, name: "Vijay Patil", ward: "Ward 2", points: 760, complaints: 7, resolved: 6, badge: " Active", badgeColor: "#818cf8", avatar: "" },
];

const BADGES = [
  { icon: "", name: "First Report", desc: "Filed your first complaint", earned: true },
  { icon: "", name: "On Fire", desc: "5 complaints in one week", earned: true },
  { icon: "", name: "Problem Solver", desc: "10 complaints resolved", earned: false },
  { icon: "", name: "Civic Hero", desc: "50 upvotes received", earned: false },
  { icon: "", name: "Evidence Pro", desc: "Uploaded photo evidence 10 times", earned: true },
  { icon: "", name: "Voice of Ward", desc: "Top citizen in your ward", earned: false },
];

export default function LeaderboardPage() {
  return (
    <AppShell>
      <div style={{ maxWidth: 1000, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "2rem" }}>
          <Link href="/dashboard" style={{ color: "var(--text-muted)", textDecoration: "none", fontSize: "0.875rem" }}>← Dashboard</Link>
        </div>
        <div style={{ textAlign: "center", marginBottom: "3rem" }}>
          <div className="section-label" style={{ display: "inline-flex", marginBottom: "1rem" }}> Gamification</div>
          <h1 className="heading-xl">Civic Leaderboard</h1>
          <p style={{ color: "var(--text-secondary)", marginTop: "0.75rem" }}>India&apos;s first civic credit score — rewarding active citizens who build better cities.</p>
        </div>

        {/* Top 3 podium */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr 1fr", gap: "1rem", marginBottom: "2.5rem", alignItems: "flex-end" }}>
          {[LEADERS[1], LEADERS[0], LEADERS[2]].map((leader, i) => (
            <div key={leader.rank} style={{
              padding: "2rem 1.5rem", borderRadius: 16, textAlign: "center",
              background: i === 1 ? "linear-gradient(145deg, rgba(245,158,11,0.15), rgba(245,158,11,0.05))" : "rgba(255,255,255,0.04)",
              border: `1px solid ${i === 1 ? "rgba(245,158,11,0.35)" : "rgba(255,255,255,0.08)"}`,
              transform: i === 1 ? "scale(1.05)" : "scale(1)",
            }}>
              <div style={{ fontSize: i === 1 ? "3.5rem" : "2.5rem", marginBottom: "0.5rem" }}>{leader.avatar}</div>
              <div style={{ fontSize: i === 1 ? "2rem" : "1.5rem" }}>{["","",""][i]}</div>
              <div style={{ fontWeight: 800, fontFamily: "var(--font-display)", marginTop: "0.5rem" }}>{leader.name}</div>
              <div style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>{leader.ward}</div>
              <div style={{ fontSize: i === 1 ? "1.75rem" : "1.25rem", fontWeight: 900, color: leader.badgeColor, fontFamily: "var(--font-display)", margin: "0.75rem 0" }}>
                {leader.points.toLocaleString()}
              </div>
              <div style={{ color: "var(--text-muted)", fontSize: "0.75rem" }}>Civic Points</div>
            </div>
          ))}
        </div>

        {/* Full table */}
        <div className="card" style={{ padding: "1.5rem", marginBottom: "2rem" }}>
          <h2 style={{ fontWeight: 700, marginBottom: "1.25rem" }}> Full Rankings</h2>
          {LEADERS.map(leader => (
            <div key={leader.rank} style={{
              display: "flex", alignItems: "center", gap: "1rem",
              padding: "0.875rem", borderRadius: 10, marginBottom: "0.5rem",
              background: leader.rank === 4 ? "rgba(79,70,229,0.08)" : "rgba(255,255,255,0.03)",
              border: leader.rank === 4 ? "1px solid rgba(79,70,229,0.2)" : "1px solid transparent",
              transition: "all 0.2s",
            }}>
              <div style={{ width: 32, textAlign: "center", fontWeight: 900, color: ["#f59e0b","#9ca3af","#b45309"][leader.rank-1] || "var(--text-muted)", fontSize: "1rem" }}>
                {leader.rank <= 3 ? ["","",""][leader.rank-1] : `#${leader.rank}`}
              </div>
              <div style={{ width: 36, height: 36, borderRadius: "50%", background: "rgba(79,70,229,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem" }}>{leader.avatar}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: "0.9rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  {leader.name}
                  {leader.rank === 4 && <span className="badge badge-primary" style={{ fontSize: "0.65rem" }}>You</span>}
                </div>
                <div style={{ color: "var(--text-muted)", fontSize: "0.75rem" }}>{leader.ward}</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontWeight: 700, color: "#818cf8", fontFamily: "var(--font-display)" }}>{leader.points.toLocaleString()}</div>
                <div style={{ color: "var(--text-muted)", fontSize: "0.68rem" }}>points</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontWeight: 700 }}>{leader.complaints}</div>
                <div style={{ color: "var(--text-muted)", fontSize: "0.68rem" }}>filed</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontWeight: 700, color: "#10b981" }}>{leader.resolved}</div>
                <div style={{ color: "var(--text-muted)", fontSize: "0.68rem" }}>resolved</div>
              </div>
              <span style={{ color: leader.badgeColor, fontSize: "0.78rem", fontWeight: 600 }}>{leader.badge}</span>
            </div>
          ))}
        </div>

        {/* Badges */}
        <div className="card" style={{ padding: "1.5rem" }}>
          <h2 style={{ fontWeight: 700, marginBottom: "1.25rem" }}> Achievement Badges</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: "0.875rem" }}>
            {BADGES.map(badge => (
              <div key={badge.name} style={{
                padding: "1.25rem", borderRadius: 12, textAlign: "center",
                background: badge.earned ? "rgba(79,70,229,0.1)" : "rgba(255,255,255,0.03)",
                border: `1px solid ${badge.earned ? "rgba(79,70,229,0.25)" : "rgba(255,255,255,0.06)"}`,
                opacity: badge.earned ? 1 : 0.5, transition: "all 0.2s",
              }}>
                <div style={{ fontSize: "2rem", marginBottom: "0.5rem", filter: badge.earned ? "none" : "grayscale(1)" }}>{badge.icon}</div>
                <div style={{ fontWeight: 700, fontSize: "0.82rem", marginBottom: "0.25rem" }}>{badge.name}</div>
                <div style={{ color: "var(--text-muted)", fontSize: "0.72rem", lineHeight: 1.4 }}>{badge.desc}</div>
                {badge.earned && <span className="badge badge-success" style={{ marginTop: "0.5rem" }}>Earned</span>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
