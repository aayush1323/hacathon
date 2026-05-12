"use client";
import { useState, useEffect } from "react";
import AppShell from "@/components/AppShell";
import { motion } from "framer-motion";

export default function AdminAnalytics() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/analytics")
      .then(res => res.json())
      .then(json => {
        setData(json);
        setLoading(false);
      });
  }, []);

  return (
    <AppShell>
      <div style={{ maxWidth: 1200, margin: "0 auto", paddingBottom: "2rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
          <div>
            <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.75rem" }}>Platform Analytics</h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>AI-powered insights and predictions</p>
          </div>
          <button className="btn btn-secondary btn-sm">Download Report PDF</button>
        </div>

        {loading ? (
          <div className="skeleton" style={{ height: 400, borderRadius: 14 }} />
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "1.5rem" }}>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card" style={{ padding: "1.5rem" }}>
              <h3 style={{ fontWeight: 700, marginBottom: "1.5rem", fontSize: "1rem" }}> Complaints by Category</h3>
              {data?.categoryData?.map((c: any) => (
                <div key={c.name} style={{ marginBottom: "1rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem" }}>
                    <span style={{ fontSize: "0.875rem", fontWeight: 600 }}>{c.name}</span>
                    <span style={{ fontSize: "0.875rem", color: "var(--text-secondary)", fontWeight: 700 }}>{c.value}</span>
                  </div>
                  <div className="progress-bar">
                    <div style={{ height: "100%", borderRadius: 3, background: "linear-gradient(90deg, #4f46e5, #818cf8)", width: `${(c.value / Math.max(data.total, 1)) * 100}%`, transition: "width 1s ease" }} />
                  </div>
                </div>
              ))}
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card" style={{ padding: "1.5rem" }}>
              <h3 style={{ fontWeight: 700, marginBottom: "1.5rem", fontSize: "1rem" }}> Heatmap by Ward</h3>
              {data?.wardData?.map((w: any) => (
                <div key={w.name} style={{ marginBottom: "1rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem" }}>
                    <span style={{ fontSize: "0.875rem", fontWeight: 600 }}>{w.name}</span>
                    <span style={{ fontSize: "0.875rem", color: "var(--text-secondary)", fontWeight: 700 }}>{w.value}</span>
                  </div>
                  <div className="progress-bar">
                    <div style={{ height: "100%", borderRadius: 3, background: "linear-gradient(90deg, #f59e0b, #fbbf24)", width: `${(w.value / Math.max(data.total, 1)) * 100}%`, transition: "width 1s ease" }} />
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
