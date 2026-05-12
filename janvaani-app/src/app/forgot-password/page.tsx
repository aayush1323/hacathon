"use client";
import { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail]     = useState("");
  const [sent, setSent]       = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr]         = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErr("Please enter a valid email address"); return;
    }
    setLoading(true); setErr("");
    await new Promise(r => setTimeout(r, 1500)); // Simulate API
    setLoading(false);
    setSent(true);
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "radial-gradient(ellipse 100% 80% at 50% 0%, rgba(79,70,229,0.18) 0%, transparent 60%), #080b14",
      padding: "2rem",
    }}>
      <div className="grid-bg" style={{ position: "absolute", inset: 0, opacity: 0.35 }} />
      <div style={{ width: "100%", maxWidth: 440, position: "relative", zIndex: 10 }}>

        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <Link href="/login" style={{ display: "inline-flex", alignItems: "center", gap: "0.6rem", textDecoration: "none", marginBottom: "1.75rem" }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#4f46e5,#7c3aed)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, color: "white" }}>J</div>
            <span style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: "1.2rem" }}>JAN<span style={{ background: "linear-gradient(135deg,#818cf8,#06b6d4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>VAANI</span></span>
          </Link>
        </div>

        <div className="glass-card" style={{ padding: "2.5rem 2rem", textAlign: "center" }}>
          {!sent ? (
            <>
              <div style={{ fontSize: "3rem", marginBottom: "1rem" }}></div>
              <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.4rem", marginBottom: "0.5rem" }}>Forgot Password?</h1>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem", lineHeight: 1.7, marginBottom: "2rem" }}>
                No worries! Enter your registered email and we&apos;ll send a password reset link.
              </p>
              {err && <div style={{ padding: "0.75rem", borderRadius: 10, background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)", color: "#f87171", fontSize: "0.85rem", marginBottom: "1rem" }}> {err}</div>}
              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem", textAlign: "left" }}>
                <div>
                  <label className="label">Email Address</label>
                  <input className="input" type="email" value={email} onChange={e => { setEmail(e.target.value); setErr(""); }} placeholder="you@example.com" autoFocus />
                </div>
                <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: "100%", justifyContent: "center", marginTop: "0.5rem" }}>
                  {loading ? (
                    <><span style={{ width: 16, height: 16, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", animation: "spin-slow 0.7s linear infinite", display: "inline-block" }} /> Sending…</>
                  ) : " Send Reset Link"}
                </button>
              </form>
            </>
          ) : (
            <>
              <div style={{ fontSize: "3.5rem", marginBottom: "1rem" }}></div>
              <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.3rem", marginBottom: "0.75rem" }}>Reset Link Sent!</h2>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem", lineHeight: 1.7, marginBottom: "1.75rem" }}>
                We&apos;ve sent a password reset link to<br />
                <strong style={{ color: "var(--text-primary)" }}>{email}</strong>.<br />
                Check your inbox (and spam folder).
              </p>
              <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center" }}>
                <Link href="/login" className="btn btn-primary">← Back to Login</Link>
                <button onClick={() => { setSent(false); setEmail(""); }} className="btn btn-secondary">Resend</button>
              </div>
            </>
          )}
        </div>

        <p style={{ textAlign: "center", marginTop: "1.5rem", fontSize: "0.875rem", color: "var(--text-secondary)" }}>
          Remember your password?{" "}
          <Link href="/login" style={{ color: "#818cf8", fontWeight: 700, textDecoration: "none" }}>Sign In →</Link>
        </p>
      </div>
    </div>
  );
}
