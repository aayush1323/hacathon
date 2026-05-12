"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/store/authContext";
import { User, Lock, Briefcase, MapPin, CheckCircle, Users, Shield } from "lucide-react";
import dynamic from "next/dynamic";

const LocationPicker = dynamic(() => import("@/components/LocationPicker"), { 
  ssr: false,
  loading: () => <div className="skeleton" style={{ height: 300, borderRadius: 12, background: "rgba(255,255,255,0.05)" }} />
});

const STEPS = [
  { label: "Personal Info", icon: <User size={16} /> },
  { label: "Security",      icon: <Lock size={16} /> },
  { label: "Role",          icon: <Briefcase size={16} /> },
  { label: "Location",      icon: <MapPin size={16} /> },
  { label: "Verify",        icon: <CheckCircle size={16} /> },
];

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [timer, setTimer] = useState(0);

  const [formData, setFormData] = useState({
    fullName: "", email: "", phone: "",
    password: "", confirmPassword: "",
    role: "citizen",
    ward: "", city: "", state: "", address: "",
    latitude: 0, longitude: 0,
    preferredLanguage: "English"
  });

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timer > 0) interval = setInterval(() => setTimer(t => t - 1), 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const updateForm = (updates: Partial<typeof formData>) => {
    setFormData(prev => ({ ...prev, ...updates }));
    setError("");
  };

  const nextStep = () => setStep(s => Math.min(s + 1, 5));
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  const detectLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { latitude, longitude } = pos.coords;
      try {
        const res = await fetch("/api/location/reverse-geocode", {
          method: "POST",
          body: JSON.stringify({ lat: latitude, lon: longitude })
        });
        const data = await res.json();
        updateForm({
          latitude, longitude,
          city: data.city, state: data.state, ward: data.ward, address: data.fullAddress
        });
      } catch (err) {
        setError("Failed to fetch address details.");
      } finally {
        setLoading(false);
      }
    }, () => {
      setError("Location access denied. Please enter manually.");
      setLoading(false);
    });
  };

  const sendOTP = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ phone: formData.phone })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setOtpSent(true);
      setTimer(60);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFinalRegister = async () => {
    setLoading(true);
    setError("");
    try {
      const vRes = await fetch("/api/auth/verify-otp", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ phone: formData.phone, otp }) });
      const vData = await vRes.json();
      if (!vRes.ok) throw new Error(vData.error);

      const rRes = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify(formData) });
      const rData = await rRes.json();
      if (!rRes.ok) throw new Error(rData.error);

      login(rData.user, rData.accessToken);
      router.push(rData.redirectTo);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)", display: "flex", alignItems: "center", justifyContent: "center", padding: "2.5rem", position: "relative", overflow: "hidden" }}>
      {/* Visual background elements */}
      <div style={{ position: "absolute", top: "20%", left: "10%", width: "30%", height: "30%", background: "rgba(79,70,229,0.08)", filter: "blur(100px)", zIndex: 0 }} />
      <div style={{ position: "absolute", bottom: "10%", right: "15%", width: "40%", height: "40%", background: "rgba(6,182,212,0.06)", filter: "blur(120px)", zIndex: 0 }} />

      <div style={{ maxWidth: 580, width: "100%", zIndex: 1 }}>
        {/* Progress Stepper */}
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "3rem", position: "relative" }}>
          <div style={{ position: "absolute", top: "16px", left: "10%", right: "10%", height: "2px", background: "rgba(255,255,255,0.06)", zIndex: -1 }} />
          <div style={{ position: "absolute", top: "16px", left: "10%", width: `${(step - 1) * 20}%`, height: "2px", background: "linear-gradient(90deg, #4f46e5, #06b6d4)", zIndex: -1, transition: "width 0.4s ease" }} />
          
          {STEPS.map((s, i) => (
            <div key={i} style={{ textAlign: "center", width: "60px" }}>
              <div style={{
                width: 34, height: 34, borderRadius: "50%", margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "center",
                background: step > i + 1 ? "linear-gradient(135deg, #10b981, #059669)" : step === i + 1 ? "linear-gradient(135deg, #4f46e5, #06b6d4)" : "rgba(15,23,42,0.8)",
                border: step === i + 1 ? "2px solid rgba(129,140,248,0.5)" : "2px solid rgba(255,255,255,0.08)",
                color: step >= i + 1 ? "white" : "var(--text-muted)", fontSize: "0.9rem", fontWeight: 700,
                boxShadow: step === i + 1 ? "0 0 15px rgba(79,70,229,0.3)" : "none", transition: "all 0.3s"
              }}>{step > i + 1 ? "" : s.icon}</div>
              <div style={{ fontSize: "0.65rem", marginTop: "0.6rem", fontWeight: 700, color: step >= i + 1 ? "var(--text-primary)" : "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{s.label}</div>
            </div>
          ))}
        </div>

        <motion.div 
          key={step}
          initial={{ opacity: 0, scale: 0.98, x: 10 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          className="glass-card" 
          style={{ padding: "3rem", minHeight: 480, display: "flex", flexDirection: "column" }}
        >
          {error && <div style={{ padding: "0.875rem 1.25rem", borderRadius: 12, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", color: "#f87171", fontSize: "0.85rem", marginBottom: "1.75rem" }}>{error}</div>}

          {/* STEP 1: PERSONAL INFO */}
          {step === 1 && (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.5rem", marginBottom: "0.5rem" }}>Tell us about yourself</h2>
              <div className="input-group"><label className="label">Full Name</label><input className="input" placeholder="e.g. Rahul Sharma" value={formData.fullName} onChange={e => updateForm({ fullName: e.target.value })} /></div>
              <div className="input-group"><label className="label">Email Address</label><input className="input" type="email" placeholder="rahul@example.com" value={formData.email} onChange={e => updateForm({ email: e.target.value })} /></div>
              <div className="input-group"><label className="label">Mobile Number</label><input className="input" placeholder="9876543210" value={formData.phone} onChange={e => updateForm({ phone: e.target.value })} /></div>
              <button className="btn btn-primary btn-lg" style={{ marginTop: "auto", justifyContent: "center" }} onClick={nextStep} disabled={!formData.fullName || !formData.email || !formData.phone}>Continue →</button>
            </div>
          )}

          {/* STEP 2: SECURITY */}
          {step === 2 && (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.5rem", marginBottom: "0.5rem" }}>Secure your account</h2>
              <div className="input-group"><label className="label">Password</label><input className="input" type="password" value={formData.password} onChange={e => updateForm({ password: e.target.value })} /></div>
              <div className="input-group"><label className="label">Confirm Password</label><input className="input" type="password" value={formData.confirmPassword} onChange={e => updateForm({ confirmPassword: e.target.value })} /></div>
              <div style={{ padding: "1rem", background: "rgba(255,255,255,0.03)", borderRadius: 10, fontSize: "0.75rem", color: "var(--text-muted)", lineHeight: 1.6 }}>
                 Password must be 8+ characters, including at least one uppercase letter, one number, and one special character.
              </div>
              <div style={{ display: "flex", gap: "0.75rem", marginTop: "auto" }}>
                <button className="btn btn-secondary btn-lg" style={{ flex: 1, justifyContent: "center" }} onClick={prevStep}>Back</button>
                <button className="btn btn-primary btn-lg" style={{ flex: 2, justifyContent: "center" }} onClick={nextStep} disabled={formData.password !== formData.confirmPassword || formData.password.length < 8}>Continue →</button>
              </div>
            </div>
          )}

          {/* STEP 3: ROLE */}
          {step === 3 && (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "1rem" }}>
              <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.5rem", marginBottom: "0.5rem" }}>How will you use JANVAANI?</h2>
              {[
                { id: "citizen", label: "Citizen", desc: "Report civic issues, track resolution, and build community.", icon: <Users size={32} /> },
                { id: "officer", label: "Govt. Officer", desc: "Access department dashboard to resolve assigned tasks.", icon: <Briefcase size={32} /> },
                { id: "admin",   label: "Administrator", desc: "Monitor city-wide performance and manage ward resources.", icon: <Shield size={32} /> }
              ].map(r => (
                <button key={r.id} onClick={() => updateForm({ role: r.id as any })} style={{
                  padding: "1.25rem", borderRadius: 14, border: `2px solid ${formData.role === r.id ? "#4f46e5" : "rgba(255,255,255,0.08)"}`,
                  background: formData.role === r.id ? "rgba(79,70,229,0.1)" : "rgba(255,255,255,0.02)",
                  textAlign: "left", cursor: "pointer", transition: "all 0.2s", display: "flex", gap: "1rem", alignItems: "center"
                }}>
                  <span style={{ fontSize: "1.75rem" }}>{r.icon}</span>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: "0.95rem", color: formData.role === r.id ? "#818cf8" : "var(--text-primary)" }}>{r.label}</div>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.2rem" }}>{r.desc}</div>
                  </div>
                </button>
              ))}
              <div style={{ display: "flex", gap: "0.75rem", marginTop: "auto" }}>
                <button className="btn btn-secondary btn-lg" style={{ flex: 1, justifyContent: "center" }} onClick={prevStep}>Back</button>
                <button className="btn btn-primary btn-lg" style={{ flex: 2, justifyContent: "center" }} onClick={nextStep}>Continue →</button>
              </div>
            </div>
          )}

          {/* STEP 4: LOCATION */}
          {step === 4 && (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.5rem" }}>Your Location</h2>
                <button className="btn btn-secondary btn-sm" onClick={detectLocation} disabled={loading} style={{ fontSize: "0.75rem" }}>
                  {loading ? " detecting..." : " Auto-Detect"}
                </button>
              </div>

              <LocationPicker 
                initialPos={formData.latitude ? [formData.latitude, formData.longitude] : undefined}
                onLocationSelect={(lat, lon) => {
                  updateForm({ latitude: lat, longitude: lon });
                  fetch("/api/location/reverse-geocode", { method: "POST", body: JSON.stringify({ lat, lon }) })
                    .then(res => res.json())
                    .then(data => updateForm({ city: data.city, state: data.state, ward: data.ward, address: data.fullAddress }));
                }} 
              />

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div className="input-group"><label className="label">Ward / Area</label><input className="input" value={formData.ward} placeholder="e.g. Ward 14" onChange={e => updateForm({ ward: e.target.value })} /></div>
                <div className="input-group"><label className="label">City</label><input className="input" value={formData.city} placeholder="e.g. Pune" onChange={e => updateForm({ city: e.target.value })} /></div>
              </div>

              <div style={{ display: "flex", gap: "0.75rem", marginTop: "auto" }}>
                <button className="btn btn-secondary btn-lg" style={{ flex: 1, justifyContent: "center" }} onClick={prevStep}>Back</button>
                <button className="btn btn-primary btn-lg" style={{ flex: 2, justifyContent: "center" }} onClick={nextStep} disabled={!formData.ward || !formData.city}>Continue →</button>
              </div>
            </div>
          )}

          {/* STEP 5: VERIFY */}
          {step === 5 && (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "1.5rem", justifyContent: "center" }}>
              {!otpSent ? (
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: "3rem", marginBottom: "1rem" }}></div>
                  <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.5rem", marginBottom: "0.75rem" }}>Phone Verification</h2>
                  <p style={{ color: "var(--text-secondary)", marginBottom: "2rem", lineHeight: 1.6 }}>We will send a secure 6-digit code to<br /><strong style={{ color: "white", fontSize: "1.1rem" }}>+91 {formData.phone}</strong></p>
                  <button className="btn btn-primary btn-lg" onClick={sendOTP} disabled={loading} style={{ width: "100%", justifyContent: "center" }}>
                    {loading ? "Sending..." : "Send Verification Code"}
                  </button>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                  <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.5rem", textAlign: "center" }}>Enter Code</h2>
                  <div style={{ display: "flex", justifyContent: "center" }}>
                    <input className="input" placeholder="0 0 0 0 0 0" maxLength={6} value={otp} onChange={e => setOtp(e.target.value)} style={{ textAlign: "center", fontSize: "2rem", letterSpacing: "0.75rem", fontWeight: 900, background: "rgba(255,255,255,0.04)", border: "2px solid rgba(79,70,229,0.3)", borderRadius: 16, width: "100%", maxWidth: 340, padding: "1.25rem" }} autoFocus />
                  </div>
                  <div style={{ textAlign: "center", fontSize: "0.875rem" }}>
                    {timer > 0 ? (
                      <span style={{ color: "var(--text-muted)" }}>Resend code in <strong style={{ color: "#818cf8" }}>{timer}s</strong></span>
                    ) : (
                      <button onClick={sendOTP} style={{ background: "none", border: "none", color: "#818cf8", cursor: "pointer", fontWeight: 700, textDecoration: "underline" }}>Resend OTP</button>
                    )}
                  </div>
                  <button className="btn btn-primary btn-lg" onClick={handleFinalRegister} disabled={loading || otp.length < 6} style={{ width: "100%", justifyContent: "center" }}>
                    {loading ? "Verifying..." : "Verify & Create Account"}
                  </button>
                </div>
              )}
              <button className="btn btn-ghost" onClick={() => otpSent ? setOtpSent(false) : prevStep()} disabled={loading} style={{ justifyContent: "center" }}>Back</button>
            </div>
          )}
        </motion.div>

        <div style={{ textAlign: "center", marginTop: "2rem", fontSize: "0.9rem", color: "var(--text-muted)" }}>
          Already registered? <Link href="/login" style={{ color: "#818cf8", fontWeight: 700 }}>Sign In here</Link>
        </div>
      </div>
    </div>
  );
}
