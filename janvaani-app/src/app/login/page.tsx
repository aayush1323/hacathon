"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/store/authContext";

const DEMO_USERS = [
  { label: "Citizen", email: "citizen@janvaani.gov.in", pass: "Citizen@123", icon: "" },
  { label: "Admin",   email: "admin@janvaani.gov.in",   pass: "Admin@123",   icon: "" },
  { label: "Officer", email: "officer@janvaani.gov.in", pass: "Officer@123", icon: "" },
];

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ email: "", password: "", remember: true });

  const handleLogin = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!formData.email || !formData.password) return;
    
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");

      login(data.user, data.accessToken, formData.remember);
      router.push(data.redirectTo);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (user: typeof DEMO_USERS[0]) => {
    setFormData({ email: user.email, password: user.pass, remember: true });
    setError("");
  };

  return (
    <div className="auth-page" style={{ minHeight: "100vh", background: "var(--bg-primary)", display: "flex", alignItems: "center", justifyContent: "center", padding: "1.5rem", position: "relative", overflow: "hidden" }}>
      {/* Background Blobs */}
      <div style={{ position: "absolute", top: "-10%", left: "-10%", width: "40%", height: "40%", background: "radial-gradient(circle, rgba(79,70,229,0.15) 0%, transparent 70%)", filter: "blur(60px)", zIndex: 0 }} />
      <div style={{ position: "absolute", bottom: "-10%", right: "-10%", width: "50%", height: "50%", background: "radial-gradient(circle, rgba(6,182,212,0.12) 0%, transparent 70%)", filter: "blur(80px)", zIndex: 0 }} />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card" 
        style={{ maxWidth: 1000, width: "100%", display: "flex", minHeight: 640, padding: 0, overflow: "hidden", border: "1px solid rgba(255,255,255,0.08)", zIndex: 1 }}
      >
        {/* Left: Branding & Visuals */}
        <div style={{ flex: 1.1, background: "rgba(15,23,42,0.6)", padding: "3.5rem", display: "flex", flexDirection: "column", borderRight: "1px solid rgba(255,255,255,0.05)", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "relative", zIndex: 2 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "3rem" }}>
              <div style={{ width: 42, height: 42, background: "linear-gradient(135deg, #4f46e5, #7c3aed)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, color: "white", fontSize: "1.25rem", boxShadow: "0 0 20px rgba(79,70,229,0.4)" }}>J</div>
              <div>
                <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.5rem", letterSpacing: "-0.02em", lineHeight: 1 }}>JAN<span style={{ color: "#818cf8" }}>VAANI</span></h2>
                <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 600 }}>2.0 Ecosystem</span>
              </div>
            </div>

            <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "2.75rem", lineHeight: 1.1, marginBottom: "1.5rem", background: "linear-gradient(to bottom right, #fff, #94a3b8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Smart Governance<br /><span style={{ color: "#818cf8" }}>Elevated.</span>
            </h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "1.05rem", lineHeight: 1.6, maxWidth: 380, marginBottom: "2.5rem" }}>
              Empowering 1.4 billion citizens with real-time AI resolution and transparent governance tracking.
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {[
                { icon: "", text: "AI classification in 2 seconds" },
                { icon: "", text: "22 Indian languages supported" },
                { icon: "", text: "Real-time GPS tracking & SLA" }
              ].map((f, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: "0.875rem", color: "var(--text-muted)", fontSize: "0.9rem" }}>
                  <span style={{ fontSize: "1.25rem" }}>{f.icon}</span>
                  <span>{f.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Animated City SVG/Illustration could go here */}
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "40%", background: "linear-gradient(to top, rgba(79,70,229,0.1), transparent)", zIndex: 1 }} />
        </div>

        {/* Right: Login Form */}
        <div style={{ flex: 1, padding: "3.5rem", display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ marginBottom: "2.5rem" }}>
            <h2 style={{ fontSize: "1.85rem", fontWeight: 800, marginBottom: "0.5rem", fontFamily: "var(--font-display)" }}>Welcome back </h2>
            <p style={{ color: "var(--text-muted)", fontSize: "0.95rem" }}>Sign in to your JANVAANI account</p>
          </div>

          {/* Demo Credentials */}
          <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 14, padding: "1.25rem", marginBottom: "2rem" }}>
            <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.875rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
               Demo Credentials
            </div>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              {DEMO_USERS.map(u => (
                <button key={u.label} onClick={() => fillDemo(u)} style={{ flex: 1, padding: "0.6rem", borderRadius: 8, border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.03)", cursor: "pointer", fontSize: "0.75rem", fontWeight: 600, color: "var(--text-secondary)", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.4rem", transition: "all 0.2s" }} onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.08)"} onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.03)"}>
                  {u.icon} {u.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            <AnimatePresence mode="wait">
              {error && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} style={{ padding: "0.75rem 1rem", borderRadius: 10, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", color: "#f87171", fontSize: "0.85rem" }}>
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="input-group">
              <label className="label">Email or Mobile Number</label>
              <input 
                className="input" 
                placeholder="you@example.com or 9876543210" 
                value={formData.email}
                onChange={e => setFormData(prev => ({ ...prev, email: e.target.value }))}
                required 
              />
            </div>

            <div className="input-group">
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                <label className="label" style={{ marginBottom: 0 }}>Password</label>
                <Link href="/forgot-password" style={{ fontSize: "0.75rem", color: "#818cf8", fontWeight: 600 }}>Forgot?</Link>
              </div>
              <div style={{ position: "relative" }}>
                <input 
                  className="input" 
                  type={showPassword ? "text" : "password"} 
                  placeholder="••••••••" 
                  value={formData.password}
                  onChange={e => setFormData(prev => ({ ...prev, password: e.target.value }))}
                  required 
                  style={{ paddingRight: "3rem" }}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: "absolute", right: "1rem", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)" }}>
                  {showPassword ? "" : ""}
                </button>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
              <input 
                type="checkbox" 
                id="remember" 
                checked={formData.remember}
                onChange={e => setFormData(prev => ({ ...prev, remember: e.target.checked }))}
                style={{ width: 16, height: 16, cursor: "pointer", accentColor: "#4f46e5" }} 
              />
              <label htmlFor="remember" style={{ fontSize: "0.875rem", color: "var(--text-secondary)", cursor: "pointer" }}>Keep me signed in</label>
            </div>

            <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ width: "100%", justifyContent: "center", fontSize: "1rem" }}>
              {loading ? (
                <span className="spinner" style={{ width: 20, height: 20, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
              ) : "Sign In to JANVAANI"}
            </button>
          </form>

          <div style={{ marginTop: "2.5rem", textAlign: "center", fontSize: "0.9rem", color: "var(--text-muted)" }}>
            Don't have an account? <Link href="/register" style={{ color: "#818cf8", fontWeight: 700 }}>Create Account →</Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
