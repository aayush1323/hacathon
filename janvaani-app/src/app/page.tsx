"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { 
  CheckCircle, Map, Zap, Star, BrainCircuit, Globe, Activity, 
  Award, ShieldAlert, BarChart3, Link as LinkIcon, AlertTriangle,
  Droplet, Trash2, HeartPulse, GraduationCap, Leaf, Navigation
} from "lucide-react";

const STATS = [
  { label: "Complaints Resolved", value: "2,47,891", icon: <CheckCircle size={28} color="#10b981" /> },
  { label: "Cities Connected", value: "312", icon: <Map size={28} color="#818cf8" /> },
  { label: "Avg Resolution Time", value: "48hrs", icon: <Zap size={28} color="#f59e0b" /> },
  { label: "Citizen Satisfaction", value: "94%", icon: <Star size={28} color="#f97316" /> },
];

const FEATURES = [
  { icon: <BrainCircuit size={24} color="#818cf8" />, title: "AI Complaint Classifier", desc: "Automatically categorizes, scores urgency, detects spam and routes to the right department in seconds." },
  { icon: <Map size={24} color="#06b6d4" />, title: "Live Issue Heatmap", desc: "Real-time geographic visualization of civic issues across your city with predictive risk zones." },
  { icon: <Globe size={24} color="#10b981" />, title: "Multilingual Support", desc: "Submit in Hindi, English, Hinglish or 20+ regional languages. Voice-to-text powered by Whisper AI." },
  { icon: <Activity size={24} color="#f59e0b" />, title: "Real-time Tracking", desc: "Get live status updates via push notifications, SMS and email. QR code tracking for every complaint." },
  { icon: <Award size={24} color="#8b5cf6" />, title: "Civic Leaderboard", desc: "Earn points, badges and rewards for active civic participation. India's first civic credit score." },
  { icon: <ShieldAlert size={24} color="#ef4444" />, title: "Emergency SOS", desc: "One-tap emergency reporting with automatic escalation to disaster management and local authorities." },
  { icon: <BarChart3 size={24} color="#3b82f6" />, title: "Smart Analytics", desc: "AI-powered dashboards for administrators with SLA tracking, officer performance and trend analysis." },
  { icon: <LinkIcon size={24} color="#14b8a6" />, title: "Blockchain Audit Trail", desc: "Tamper-proof complaint history on-chain ensuring full transparency and public accountability." },
];

const CATEGORIES = [
  { icon: <AlertTriangle size={16} />, label: "Roads & Infrastructure", color: "#f59e0b" },
  { icon: <Droplet size={16} />, label: "Water Supply", color: "#06b6d4" },
  { icon: <Zap size={16} />, label: "Electricity", color: "#f97316" },
  { icon: <Trash2 size={16} />, label: "Sanitation", color: "#10b981" },
  { icon: <HeartPulse size={16} />, label: "Health Services", color: "#ef4444" },
  { icon: <GraduationCap size={16} />, label: "Education", color: "#8b5cf6" },
  { icon: <Leaf size={16} />, label: "Environment", color: "#22c55e" },
  { icon: <ShieldAlert size={16} />, label: "Public Safety", color: "#ec4899" },
];

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  const [activeCategory, setActiveCategory] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setActiveCategory(p => (p + 1) % CATEGORIES.length), 2000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div style={{ background: "var(--bg-primary)", minHeight: "100vh", color: "var(--text-primary)" }}>

      {/* NAVBAR */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 200,
        padding: "0.875rem 2rem",
        background: scrolled ? "rgba(8,11,20,0.85)" : "transparent",
        backdropFilter: scrolled ? "blur(20px)" : "none",
        borderBottom: scrolled ? "1px solid rgba(255,255,255,0.08)" : "none",
        transition: "all 0.35s ease",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "linear-gradient(135deg,#4f46e5,#7c3aed)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "1.1rem", fontWeight: 900, color: "white",
            boxShadow: "0 4px 15px rgba(79,70,229,0.5)",
          }}>J</div>
          <span style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.2rem", letterSpacing: "-0.02em" }}>
            JAN<span style={{ background: "linear-gradient(135deg,#4f46e5,#06b6d4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>VAANI</span>
          </span>
        </div>
        <div style={{ display: "flex", gap: "2rem", alignItems: "center" }}>
          {["Features","How It Works","Community","About"].map(item => (
            <a key={item} href={`#${item.toLowerCase().replace(/ /g,"-")}`}
              style={{ color: "var(--text-secondary)", textDecoration: "none", fontSize: "0.875rem", fontWeight: 500, transition: "color 0.2s" }}
              onMouseEnter={e => (e.currentTarget.style.color = "#818cf8")}
              onMouseLeave={e => (e.currentTarget.style.color = "var(--text-secondary)")}
            >{item}</a>
          ))}
        </div>
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <Link href="/login" className="btn btn-secondary btn-sm">Sign In</Link>
          <Link href="/report" className="btn btn-primary btn-sm">File Complaint</Link>
        </div>
      </nav>

      {/* HERO */}
      <section style={{
        minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
        position: "relative", overflow: "hidden", paddingTop: "80px",
        background: "radial-gradient(ellipse 100% 80% at 50% 0%, rgba(79,70,229,0.18) 0%, transparent 60%), radial-gradient(ellipse 60% 60% at 80% 80%, rgba(124,58,237,0.12) 0%, transparent 60%), #080b14",
      }}>
        {/* Grid bg */}
        <div className="grid-bg" style={{ position: "absolute", inset: 0, opacity: 0.5 }} />

        {/* Animated orbs */}
        <div className="blur-orb" style={{ width: 600, height: 600, background: "rgba(79,70,229,0.12)", top: -200, left: -100 }} />
        <div className="blur-orb" style={{ width: 400, height: 400, background: "rgba(124,58,237,0.1)", bottom: -100, right: -50 }} />
        <div className="blur-orb animate-float" style={{ width: 200, height: 200, background: "rgba(6,182,212,0.12)", top: "30%", right: "15%" }} />

        <div style={{ position: "relative", zIndex: 10, textAlign: "center", maxWidth: 900, padding: "0 2rem" }}>
          <div className="section-label animate-fade-in" style={{ display: "inline-flex", marginBottom: "1.5rem" }}>
            <span></span> India&apos;s Next-Gen AI Governance Platform
          </div>
          <h1 className="heading-hero animate-fade-in delay-100" style={{ marginBottom: "1.5rem" }}>
            Your Voice,{" "}
            <span style={{ background: "linear-gradient(135deg,#4f46e5,#7c3aed,#06b6d4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
              Amplified by AI
            </span>
          </h1>
          <p className="animate-fade-in delay-200" style={{
            fontSize: "clamp(1rem, 2.5vw, 1.25rem)", color: "var(--text-secondary)", maxWidth: 680, margin: "0 auto 2.5rem",
            lineHeight: 1.7,
          }}>
            JANVAANI transforms civic grievance reporting into intelligent governance. AI-powered, multilingual, and real-time — turning citizen complaints into city solutions.
          </p>
          <div className="animate-fade-in delay-300" style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/report" className="btn btn-primary btn-lg" style={{ gap: "0.6rem" }}>
               File a Complaint
            </Link>
            <Link href="/track" className="btn btn-secondary btn-lg">
               Track Your Issue
            </Link>
            <Link href="/dashboard" className="btn btn-ghost btn-lg">
               Live Dashboard
            </Link>
          </div>

          {/* Floating category pills */}
          <div className="animate-fade-in delay-400" style={{ marginTop: "3rem", display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0.6rem" }}>
            {CATEGORIES.map((cat, i) => (
              <div key={cat.label} style={{
                padding: "0.4rem 1rem",
                borderRadius: "999px",
                border: `1px solid ${i === activeCategory ? cat.color + "60" : "rgba(255,255,255,0.08)"}`,
                background: i === activeCategory ? `${cat.color}18` : "rgba(255,255,255,0.03)",
                color: i === activeCategory ? cat.color : "var(--text-muted)",
                fontSize: "0.8rem", fontWeight: 600,
                transition: "all 0.4s ease",
                cursor: "pointer",
              }}>{cat.icon} {cat.label}</div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div style={{
          position: "absolute", bottom: "2rem", left: "50%", transform: "translateX(-50%)",
          display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem",
          color: "var(--text-muted)", fontSize: "0.75rem",
        }}>
          <span>Scroll to explore</span>
          <div style={{
            width: 24, height: 40, border: "1.5px solid rgba(255,255,255,0.2)",
            borderRadius: 12, display: "flex", justifyContent: "center", paddingTop: 6,
          }}>
            <div style={{
              width: 3, height: 8, background: "#818cf8", borderRadius: 2,
              animation: "float 1.5s ease-in-out infinite",
            }} />
          </div>
        </div>
      </section>

      {/* STATS BAR */}
      <section style={{
        background: "rgba(79,70,229,0.06)", borderTop: "1px solid rgba(79,70,229,0.15)", borderBottom: "1px solid rgba(79,70,229,0.15)",
        padding: "2.5rem 2rem",
      }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "2rem" }}>
          {STATS.map(stat => (
            <div key={stat.label} style={{ textAlign: "center" }}>
              <div style={{ fontSize: "2rem", marginBottom: "0.25rem" }}>{stat.icon}</div>
              <div style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: "2.25rem", background: "linear-gradient(135deg,#818cf8,#06b6d4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                {stat.value}
              </div>
              <div style={{ color: "var(--text-secondary)", fontSize: "0.875rem", fontWeight: 500 }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" style={{ padding: "6rem 2rem" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "3.5rem" }}>
            <div className="section-label" style={{ display: "inline-flex" }}> Platform Capabilities</div>
            <h2 className="heading-xl" style={{ marginTop: "1rem", marginBottom: "1rem" }}>
              Built for the <span style={{ background: "linear-gradient(135deg,#4f46e5,#06b6d4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>Future of Governance</span>
            </h2>
            <p style={{ color: "var(--text-secondary)", maxWidth: 560, margin: "0 auto", lineHeight: 1.7 }}>
              Every feature is designed to reduce friction between citizens and government, powered by cutting-edge AI.
            </p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "1.25rem" }}>
            {FEATURES.map((f, i) => (
              <div key={f.title} className="card" style={{ padding: "1.75rem", animationDelay: `${i * 80}ms` }}>
                <div style={{
                  width: 52, height: 52, borderRadius: 14,
                  background: "rgba(79,70,229,0.12)", border: "1px solid rgba(79,70,229,0.2)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "1.5rem", marginBottom: "1rem",
                }}>{f.icon}</div>
                <h3 style={{ fontWeight: 700, marginBottom: "0.5rem", fontSize: "1rem" }}>{f.title}</h3>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem", lineHeight: 1.65 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" style={{
        padding: "6rem 2rem",
        background: "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(79,70,229,0.07) 0%, transparent 70%)",
        borderTop: "1px solid rgba(255,255,255,0.05)",
      }}>
        <div style={{ maxWidth: 900, margin: "0 auto", textAlign: "center" }}>
          <div className="section-label" style={{ display: "inline-flex" }}> Process</div>
          <h2 className="heading-xl" style={{ margin: "1rem 0 1rem" }}>Resolve Issues in <span style={{ background: "linear-gradient(135deg,#f59e0b,#f97316)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>4 Simple Steps</span></h2>
          <p style={{ color: "var(--text-secondary)", marginBottom: "4rem" }}>From complaint to resolution — fully transparent, AI-accelerated.</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1.5rem" }}>
            {[
              { step: "01", icon: "", title: "Report", desc: "Snap a photo, describe the issue, or use voice input. AI detects issue type automatically." },
              { step: "02", icon: "", title: "AI Analysis", desc: "Our AI classifies, scores urgency, and routes to the right department in under 2 seconds." },
              { step: "03", icon: "", title: "Action", desc: "Assigned officer is notified. You get a tracking ID and live status updates." },
              { step: "04", icon: "", title: "Resolved", desc: "Issue resolved? You earn civic points. Rate the resolution and help improve the system." },
            ].map((step) => (
              <div key={step.step} className="glass-card" style={{ padding: "2rem 1.5rem", textAlign: "center" }}>
                <div style={{
                  fontFamily: "var(--font-mono)", fontSize: "0.75rem", fontWeight: 700,
                  color: "#4f46e5", marginBottom: "0.75rem", opacity: 0.7,
                }}>STEP {step.step}</div>
                <div style={{ fontSize: "2.5rem", marginBottom: "0.75rem" }}>{step.icon}</div>
                <h3 style={{ fontWeight: 700, marginBottom: "0.5rem" }}>{step.title}</h3>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", lineHeight: 1.6 }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI CHATBOT SHOWCASE */}
      <section style={{ padding: "6rem 2rem" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4rem", alignItems: "center" }}>
          <div>
            <div className="section-label" style={{ display: "inline-flex" }}> AI Assistant</div>
            <h2 className="heading-lg" style={{ margin: "1rem 0 1rem" }}>Meet <span style={{ background: "linear-gradient(135deg,#4f46e5,#06b6d4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>SamvadAI</span> — Your Civic Guide</h2>
            <p style={{ color: "var(--text-secondary)", lineHeight: 1.75, marginBottom: "1.5rem" }}>
              SamvadAI is your 24/7 AI governance assistant. It helps draft complaints, explains government schemes, provides status updates and guides you through every civic process in your preferred language.
            </p>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.75rem", marginBottom: "2rem" }}>
              {["Speaks Hindi, English & 20 regional languages","Voice input via Whisper AI","Drafts complaints from your description","Recommends government schemes","Available 24/7, zero wait time"].map(point => (
                <li key={point} style={{ display: "flex", alignItems: "center", gap: "0.75rem", color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                  <span style={{ color: "#10b981", fontSize: "1rem" }}></span> {point}
                </li>
              ))}
            </ul>
            <Link href="/chat" className="btn btn-primary" style={{ display: "inline-flex" }}> Try SamvadAI Free</Link>
          </div>

          {/* Chat UI mockup */}
          <div className="glass-card" style={{ padding: "1.5rem", maxWidth: 400 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.25rem", paddingBottom: "1rem", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
              <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg,#4f46e5,#06b6d4)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1rem" }}></div>
              <div><div style={{ fontWeight: 700, fontSize: "0.9rem" }}>SamvadAI</div><div style={{ color: "#10b981", fontSize: "0.75rem" }}>● Online</div></div>
            </div>
            {[
              { role: "bot", msg: "Namaste!  How can I help you today? You can report an issue, track your complaint, or ask about government schemes." },
              { role: "user", msg: "There's a huge pothole on MG Road near sector 5. Very dangerous for bikes!" },
              { role: "bot", msg: "I've detected an Infrastructure issue (Roads) with High urgency. \n\nShall I file this complaint automatically? It will be routed to the Municipal Department with priority score 8.5/10." },
            ].map((m, i) => (
              <div key={i} style={{
                display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start",
                marginBottom: "0.75rem",
              }}>
                <div style={{
                  maxWidth: "80%", padding: "0.625rem 0.875rem",
                  borderRadius: m.role === "user" ? "12px 12px 2px 12px" : "12px 12px 12px 2px",
                  background: m.role === "user" ? "linear-gradient(135deg,#4f46e5,#7c3aed)" : "rgba(255,255,255,0.06)",
                  fontSize: "0.825rem", lineHeight: 1.55, color: "white",
                  whiteSpace: "pre-line",
                }}>{m.msg}</div>
              </div>
            ))}
            <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.75rem" }}>
              <input className="input" style={{ flex: 1, fontSize: "0.8rem", padding: "0.5rem 0.75rem" }} placeholder="Type in any language..." readOnly />
              <button className="btn btn-primary btn-sm">Send</button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{
        padding: "6rem 2rem", textAlign: "center",
        background: "linear-gradient(135deg, rgba(79,70,229,0.15) 0%, rgba(124,58,237,0.1) 50%, rgba(6,182,212,0.1) 100%)",
        borderTop: "1px solid rgba(79,70,229,0.2)", borderBottom: "1px solid rgba(79,70,229,0.2)",
      }}>
        <div className="section-label" style={{ display: "inline-flex", marginBottom: "1.5rem" }}> Get Started Today</div>
        <h2 className="heading-xl" style={{ marginBottom: "1rem" }}>Ready to Make Your Voice Count?</h2>
        <p style={{ color: "var(--text-secondary)", maxWidth: 560, margin: "0 auto 2.5rem", lineHeight: 1.7 }}>
          Join 10 lakh+ citizens already using JANVAANI to build better, smarter cities. Free for all citizens.
        </p>
        <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/register" className="btn btn-primary btn-lg"> Create Free Account</Link>
          <Link href="/dashboard" className="btn btn-secondary btn-lg"> View Live Dashboard</Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ padding: "3rem 2rem", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg,#4f46e5,#7c3aed)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, color: "white", fontSize: "0.9rem" }}>J</div>
            <span style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.1rem" }}>JANVAANI 2.0</span>
          </div>
          <p style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>© 2026 JANVAANI. Built for Bharat </p>
          <div style={{ display: "flex", gap: "1.5rem" }}>
            {["Privacy","Terms","Contact","API Docs"].map(l => (
              <a key={l} href="#" style={{ color: "var(--text-muted)", textDecoration: "none", fontSize: "0.8rem", transition: "color 0.2s" }}
                onMouseEnter={e => (e.currentTarget.style.color = "#818cf8")}
                onMouseLeave={e => (e.currentTarget.style.color = "var(--text-muted)")}
              >{l}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
