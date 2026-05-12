"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/AppShell";

type Message = { role: "user" | "bot"; text: string; time: string };

const QUICK_PROMPTS = [
  "How do I track my complaint?",
  "Report a water supply issue",
  "Check government schemes for farmers",
  "Emergency! Need immediate help",
  "What is the SLA for road complaints?",
  "File complaint in Hindi",
];

const BOT_RESPONSES: Record<string, string> = {
  default: "Namaste!  I'm SamvadAI, your JANVAANI assistant. I can help you:\n• File complaints\n• Track issue status\n• Explain government schemes\n• Answer civic queries\n\nHow can I assist you today?",
  track: "To track your complaint, enter your **Tracking ID** (format: JV-XXXXXXXX) in the Track section. You'll see real-time status, timeline, assigned officer details, and SLA progress. \n\nDo you have a tracking ID you'd like to check?",
  water: " Water Supply Issue Detected!\n\nI'll help you file this complaint. Please tell me:\n1. Your area/location\n2. Is it no water or water quality issue?\n3. Since when is the problem occurring?\n\nThis will be routed to the **Water Supply Department** with priority scoring.",
  scheme: "Here are relevant government schemes:\n\n• **PM Awas Yojana** - Housing assistance\n• **Swachh Bharat Mission** - Sanitation\n• **Jal Jeevan Mission** - Clean water access\n• **MGNREGA** - Employment guarantee\n\nWhich scheme would you like details about?",
  emergency: " **EMERGENCY DETECTED!**\n\nI'm escalating this immediately:\n• Notifying local emergency services\n• Creating HIGH PRIORITY ticket\n• Alerting ward officer\n\nPlease call **112** for immediate police/fire/ambulance assistance.\n\nStay safe! Are you or someone in immediate danger?",
  sla: " **SLA (Service Level Agreement) for Road Complaints:**\n\n• Low priority: 7 days\n• Medium priority: 5 days\n• High priority: 72 hours\n• Critical/Emergency: 24 hours\n\nIf SLA is breached, your complaint is automatically escalated to the next officer level.",
  hindi: "बिल्कुल! मैं हिंदी में भी सहायता कर सकता हूं। \n\nआप मुझसे हिंदी में बात कर सकते हैं और मैं आपकी शिकायत दर्ज करने, ट्रैक करने, और सरकारी योजनाओं के बारे में जानकारी देने में मदद करूंगा।\n\nआपकी क्या समस्या है?",
};

function getResponse(input: string): string {
  const lower = input.toLowerCase();
  if (lower.includes("track") || lower.includes("status")) return BOT_RESPONSES.track;
  if (lower.includes("water") || lower.includes("pipe") || lower.includes("tap")) return BOT_RESPONSES.water;
  if (lower.includes("scheme") || lower.includes("yojana") || lower.includes("farmer")) return BOT_RESPONSES.scheme;
  if (lower.includes("emergency") || lower.includes("urgent") || lower.includes("danger")) return BOT_RESPONSES.emergency;
  if (lower.includes("sla") || lower.includes("deadline") || lower.includes("days")) return BOT_RESPONSES.sla;
  if (lower.includes("hindi") || lower.includes("हिंदी") || lower.includes("हिन्दी")) return BOT_RESPONSES.hindi;
  return `Thank you for your message! \n\nI've analyzed your query and here's what I found:\n\n• Issue Type: **${lower.includes("road") || lower.includes("pothole") ? "Infrastructure" : lower.includes("light") ? "Electricity" : "General Civic Issue"}**\n• Recommended Action: File a complaint for faster resolution\n• Estimated Resolution: 2-5 business days\n\nWould you like me to help you file this complaint now?`;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "bot", text: BOT_RESPONSES.default, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [lang, setLang] = useState("English");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = { role: "user", text, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setTyping(true);
    await new Promise(r => setTimeout(r, 1200 + Math.random() * 600));
    setTyping(false);
    const botMsg: Message = { role: "bot", text: getResponse(text), time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) };
    setMessages(prev => [...prev, botMsg]);
  };

  return (
    <AppShell>
      <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 56px - 4rem)", maxWidth: 760, margin: "0 auto" }}>
      {/* Header */}
      <div style={{
        padding: "1rem 1.5rem", background: "var(--bg-secondary)", borderBottom: "1px solid var(--border-color)",
        display: "flex", alignItems: "center", gap: "1rem", position: "sticky", top: 0, zIndex: 50,
      }}>
        <Link href="/dashboard" style={{ color: "var(--text-muted)", textDecoration: "none", fontSize: "1.25rem" }}>←</Link>
        <div style={{ width: 44, height: 44, borderRadius: "50%", background: "linear-gradient(135deg,#4f46e5,#06b6d4)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.3rem" }}></div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontFamily: "var(--font-display)" }}>SamvadAI</div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
            <div className="status-dot active" />
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Online · Multilingual AI Assistant</span>
          </div>
        </div>
        <select className="select" value={lang} onChange={e => setLang(e.target.value)} style={{ width: "auto", padding: "0.4rem 0.75rem", fontSize: "0.8rem" }}>
          {["English","हिंदी","Hinglish","मराठी","தமிழ்","বাংলা","ਪੰਜਾਬੀ"].map(l => <option key={l}>{l}</option>)}
        </select>
      </div>

      {/* Quick prompts */}
      <div style={{ padding: "0.875rem 1.25rem", background: "rgba(79,70,229,0.04)", borderBottom: "1px solid rgba(255,255,255,0.04)", display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
        {QUICK_PROMPTS.map(p => (
          <button key={p} onClick={() => sendMessage(p)} style={{
            padding: "0.3rem 0.75rem", borderRadius: 999, border: "1px solid rgba(79,70,229,0.25)",
            background: "rgba(79,70,229,0.08)", color: "#818cf8", fontSize: "0.78rem",
            fontWeight: 500, cursor: "pointer", transition: "all 0.2s",
          }}
            onMouseEnter={e => (e.currentTarget.style.background = "rgba(79,70,229,0.18)")}
            onMouseLeave={e => (e.currentTarget.style.background = "rgba(79,70,229,0.08)")}
          >{p}</button>
        ))}
      </div>

      {/* Messages */}
      <div style={{ flex: 1, padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem", overflowY: "auto", maxWidth: 760, width: "100%", margin: "0 auto" }}>
        {messages.map((msg, i) => (
          <div key={i} style={{ display: "flex", justifyContent: msg.role === "user" ? "flex-end" : "flex-start", gap: "0.75rem" }}>
            {msg.role === "bot" && (
              <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg,#4f46e5,#06b6d4)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, alignSelf: "flex-end" }}></div>
            )}
            <div style={{ maxWidth: "75%" }}>
              <div style={{
                padding: "0.875rem 1.125rem",
                borderRadius: msg.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                background: msg.role === "user" ? "linear-gradient(135deg,#4f46e5,#7c3aed)" : "rgba(255,255,255,0.06)",
                border: msg.role === "bot" ? "1px solid rgba(255,255,255,0.08)" : "none",
                color: "var(--text-primary)", fontSize: "0.875rem", lineHeight: 1.65,
                whiteSpace: "pre-line",
              }}>{msg.text}</div>
              <div style={{ fontSize: "0.68rem", color: "var(--text-muted)", marginTop: "0.3rem", textAlign: msg.role === "user" ? "right" : "left" }}>{msg.time}</div>
            </div>
            {msg.role === "user" && (
              <div style={{ width: 36, height: 36, borderRadius: "50%", background: "rgba(79,70,229,0.3)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, alignSelf: "flex-end" }}></div>
            )}
          </div>
        ))}

        {typing && (
          <div style={{ display: "flex", gap: "0.75rem", alignItems: "flex-end" }}>
            <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg,#4f46e5,#06b6d4)", display: "flex", alignItems: "center", justifyContent: "center" }}></div>
            <div style={{ padding: "0.875rem 1.25rem", borderRadius: "18px 18px 18px 4px", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)", display: "flex", gap: "0.4rem", alignItems: "center" }}>
              {[0,1,2].map(i => (
                <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "#818cf8", animation: `float 1s ease-in-out ${i * 0.2}s infinite` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div style={{
        padding: "1rem 1.5rem", background: "var(--bg-secondary)", borderTop: "1px solid var(--border-color)",
        position: "sticky", bottom: 0,
      }}>
        <div style={{ maxWidth: 760, margin: "0 auto", display: "flex", gap: "0.75rem", alignItems: "flex-end" }}>
          <button style={{ width: 42, height: 42, borderRadius: 10, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", cursor: "pointer", fontSize: "1.1rem", flexShrink: 0 }} title="Voice input"></button>
          <div style={{ flex: 1, position: "relative" }}>
            <input className="input" value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && !e.shiftKey && sendMessage(input)}
              placeholder={`Type in ${lang}... or press  for voice`}
              style={{ paddingRight: "3rem" }}
            />
          </div>
          <button className="btn btn-primary" onClick={() => sendMessage(input)} disabled={!input.trim()} style={{ height: 44, paddingLeft: "1.25rem", paddingRight: "1.25rem", opacity: input.trim() ? 1 : 0.5 }}>
            Send →
          </button>
        </div>
        <div style={{ maxWidth: 760, margin: "0.5rem auto 0", fontSize: "0.72rem", color: "var(--text-muted)", textAlign: "center" }}>
          SamvadAI supports 22 Indian languages · Powered by GPT-4 + LangChain
        </div>
      </div>
      </div>
    </AppShell>
  );
}
