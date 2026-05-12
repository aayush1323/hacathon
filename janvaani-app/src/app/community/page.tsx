"use client";
import { useState } from "react";
import AppShell from "@/components/AppShell";
import { useAuth } from "@/store/authContext";

const CATEGORIES = [
  { icon: "", label: "All Topics",       count: 248 },
  { icon: "", label: "Infrastructure",   count: 67  },
  { icon: "", label: "Water & Sewage",   count: 54  },
  { icon: "", label: "Electricity",      count: 38  },
  { icon: "", label: "Sanitation",       count: 43  },
  { icon: "", label: "Environment",      count: 29  },
  { icon: "", label: "Health",           count: 17  },
];

const POSTS = [
  {
    id: 1, author: "Priya Sharma", avatar: "", ward: "Ward 7",
    badge: "Gold", time: "2h ago", category: "Infrastructure",
    title: "MG Road pothole cluster — 8 complaints from same 500m stretch!",
    content: "Fellow citizens of Ward 7, I have noticed that there are at least 8 active complaints about potholes on the same 500 metre stretch of MG Road near the bus depot. Shall we coordinate and escalate this as a cluster to the Municipal Commissioner?",
    upvotes: 124, comments: 31, tags: ["roads", "ward7", "urgent"],
    color: "#f59e0b",
  },
  {
    id: 2, author: "Amit Kumar", avatar: "", ward: "Ward 3",
    badge: "Silver", time: "5h ago", category: "Water",
    title: "Water supply disruption — pattern observed every Tuesday",
    content: "For the past 6 weeks, our area has had zero water supply every Tuesday between 8am-3pm. I have raised this with the water department but no response. Anyone else facing this issue? Let us do a coordinated complaint.",
    upvotes: 89, comments: 22, tags: ["water", "supplyissue"],
    color: "#06b6d4",
  },
  {
    id: 3, author: "Sunita Rao", avatar: "", ward: "Ward 12",
    badge: "Gold", time: "1d ago", category: "Environment",
    title: "Lokhandwala Lake cleanup drive — volunteers needed this Sunday!",
    content: "We are organising a community lake cleanup drive this Sunday 7am-11am at Lokhandwala Lake. We need 30 more volunteers! PMC has promised to provide equipment. You will earn 100 civic points for participating. Join us! ",
    upvotes: 210, comments: 67, tags: ["volunteer", "environment", "cleanup"],
    color: "#10b981",
  },
  {
    id: 4, author: "Vijay Patil", avatar: "", ward: "Ward 2",
    badge: "Active", time: "2d ago", category: "Infrastructure",
    title: "POLL: Which road in Ward 2 needs repair most urgently?",
    content: "Help us prioritise! PMC has allocated repair budget for 1 road in Ward 2 next month. Vote below for which road you think needs it most.",
    upvotes: 56, comments: 18, tags: ["poll", "roads", "ward2"],
    isPoll: true, pollOptions: ["Station Road (34%)", "Market Lane (28%)", "Park Avenue (22%)", "Colony Road (16%)"],
    color: "#818cf8",
  },
];

const TOP_CITIZENS = [
  { name: "Priya Sharma", ward: "Ward 7", pts: 4820, avatar: "" },
  { name: "Amit Kumar",   ward: "Ward 3", pts: 3960, avatar: "" },
  { name: "Sunita Rao",   ward: "Ward 12", pts: 3450, avatar: "" },
];

const MISSIONS = [
  { icon: "", title: "Lake Cleanup Drive", reward: 100, slots: "12 spots left", date: "Sun 7am" },
  { icon: "", title: "Road Survey Team",  reward: 50,  slots: "5 spots left",  date: "Mon 9am" },
  { icon: "", title: "Census Assistance",  reward: 75,  slots: "8 spots left",  date: "Sat 10am" },
];

export default function CommunityPage() {
  const { user } = useAuth();
  const [selected, setSelected]     = useState("All Topics");
  const [upvoted, setUpvoted]        = useState<Record<number, boolean>>({});
  const [votedPoll, setVotedPoll]    = useState<number | null>(null);
  const [showCreate, setShowCreate]  = useState(false);
  const [newPost, setNewPost]        = useState({ title: "", content: "", category: "Infrastructure" });
  const [search, setSearch]          = useState("");

  const handleUpvote = (id: number) => setUpvoted(prev => ({ ...prev, [id]: !prev[id] }));

  const filteredPosts = POSTS.filter(p =>
    (selected === "All Topics" || p.category === selected.split(" ")[0]) &&
    (!search || p.title.toLowerCase().includes(search.toLowerCase()) || p.content.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <AppShell>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.75rem", flexWrap: "wrap", gap: "1rem" }}>
        <div>
          <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.6rem", letterSpacing: "-0.02em" }}>Community Hub </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>Discuss, collaborate, and build a better city together</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn btn-primary">+ New Post</button>
      </div>

      {/* Search */}
      <div style={{ position: "relative", marginBottom: "1.5rem" }}>
        <span style={{ position: "absolute", left: "0.875rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }}></span>
        <input className="input" value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search discussions, issues, topics…"
          style={{ paddingLeft: "2.25rem" }} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "220px 1fr 260px", gap: "1.25rem" }}>

        {/* ── Left: Categories */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          <div className="card" style={{ padding: "1.25rem" }}>
            <h3 style={{ fontWeight: 700, fontSize: "0.85rem", marginBottom: "0.875rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Categories</h3>
            {CATEGORIES.map(cat => (
              <button key={cat.label} onClick={() => setSelected(cat.label)} style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                width: "100%", padding: "0.55rem 0.75rem", borderRadius: 8, border: "none",
                background: selected === cat.label ? "rgba(79,70,229,0.15)" : "transparent",
                color: selected === cat.label ? "#818cf8" : "var(--text-secondary)",
                cursor: "pointer", fontSize: "0.82rem", fontWeight: selected === cat.label ? 700 : 500,
                transition: "all 0.15s", marginBottom: "2px",
              }}>
                <span>{cat.icon} {cat.label}</span>
                <span style={{ fontSize: "0.7rem", background: "rgba(255,255,255,0.06)", padding: "0.1rem 0.4rem", borderRadius: 4 }}>{cat.count}</span>
              </button>
            ))}
          </div>

          {/* Trending */}
          <div className="card" style={{ padding: "1.25rem" }}>
            <h3 style={{ fontWeight: 700, fontSize: "0.85rem", marginBottom: "0.875rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}> Trending</h3>
            {["#MgRoadPotholes","#WaterCrisis","#LakeCleanup","#SLA72Hours","#SmartPune"].map(tag => (
              <div key={tag} style={{ padding: "0.4rem 0", borderBottom: "1px solid rgba(255,255,255,0.04)", fontSize: "0.8rem", color: "#818cf8", cursor: "pointer", fontWeight: 600 }}>{tag}</div>
            ))}
          </div>
        </div>

        {/* ── Center: Feed */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {filteredPosts.length === 0 && (
            <div style={{ textAlign: "center", padding: "3rem", color: "var(--text-muted)" }}>
              <div style={{ fontSize: "2.5rem", marginBottom: "0.75rem" }}></div>
              No posts found. Try a different search or category.
            </div>
          )}
          {filteredPosts.map(post => (
            <div key={post.id} className="card" style={{ padding: "1.5rem", transition: "all 0.2s" }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = "rgba(79,70,229,0.3)"}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.08)"}
            >
              {/* Post header */}
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.875rem" }}>
                <div style={{ width: 36, height: 36, borderRadius: "50%", background: `${post.color}25`, border: `1px solid ${post.color}40`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem" }}>{post.avatar}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: "0.85rem" }}>{post.author}</div>
                  <div style={{ color: "var(--text-muted)", fontSize: "0.72rem" }}>{post.ward} · {post.time}</div>
                </div>
                <span className="badge" style={{ background: `${post.color}18`, color: post.color, border: `1px solid ${post.color}30`, fontSize: "0.65rem" }}>{post.category}</span>
              </div>

              {/* Post content */}
              <h3 style={{ fontWeight: 700, fontSize: "0.95rem", marginBottom: "0.5rem", lineHeight: 1.4 }}>{post.title}</h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.82rem", lineHeight: 1.65, marginBottom: "1rem" }}>{post.content}</p>

              {/* Poll options */}
              {post.isPoll && (
                <div style={{ marginBottom: "1rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  {post.pollOptions?.map((opt, i) => {
                    const pct = parseInt(opt.match(/\d+/)![0]);
                    return (
                      <button key={i} onClick={() => setVotedPoll(i)} style={{
                        padding: "0.6rem 0.875rem", borderRadius: 8, border: `1px solid ${votedPoll === i ? post.color : "rgba(255,255,255,0.08)"}`,
                        background: "rgba(255,255,255,0.03)", cursor: "pointer", textAlign: "left",
                        color: "var(--text-primary)", fontSize: "0.82rem", position: "relative", overflow: "hidden",
                      }}>
                        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${pct}%`, background: `${post.color}18`, transition: "width 0.5s" }} />
                        <span style={{ position: "relative" }}>{opt}</span>
                        {votedPoll === i && <span style={{ marginLeft: "0.5rem", color: post.color, fontSize: "0.75rem" }}> Your vote</span>}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Tags */}
              <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginBottom: "0.875rem" }}>
                {post.tags.map(t => (
                  <span key={t} style={{ padding: "0.15rem 0.5rem", borderRadius: 4, background: "rgba(255,255,255,0.05)", color: "var(--text-muted)", fontSize: "0.7rem", fontWeight: 600 }}>#{t}</span>
                ))}
              </div>

              {/* Actions */}
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", paddingTop: "0.875rem", borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                <button onClick={() => handleUpvote(post.id)} style={{
                  display: "flex", alignItems: "center", gap: "0.4rem", padding: "0.35rem 0.75rem",
                  borderRadius: 7, border: `1px solid ${upvoted[post.id] ? "#818cf8" : "rgba(255,255,255,0.1)"}`,
                  background: upvoted[post.id] ? "rgba(79,70,229,0.12)" : "transparent",
                  color: upvoted[post.id] ? "#818cf8" : "var(--text-muted)", cursor: "pointer",
                  fontSize: "0.8rem", fontWeight: 600, transition: "all 0.2s",
                }}>
                   {post.upvotes + (upvoted[post.id] ? 1 : 0)}
                </button>
                <button style={{ display: "flex", alignItems: "center", gap: "0.4rem", padding: "0.35rem 0.75rem", borderRadius: 7, border: "1px solid rgba(255,255,255,0.08)", background: "transparent", color: "var(--text-muted)", cursor: "pointer", fontSize: "0.8rem", fontWeight: 600 }}>
                   {post.comments}
                </button>
                <button style={{ display: "flex", alignItems: "center", gap: "0.4rem", padding: "0.35rem 0.75rem", borderRadius: 7, border: "1px solid rgba(255,255,255,0.08)", background: "transparent", color: "var(--text-muted)", cursor: "pointer", fontSize: "0.8rem", fontWeight: 600 }}>
                   Share
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* ── Right: Citizens + Missions */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {/* Top citizens */}
          <div className="card" style={{ padding: "1.25rem" }}>
            <h3 style={{ fontWeight: 700, fontSize: "0.85rem", marginBottom: "0.875rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}> Top Citizens</h3>
            {TOP_CITIZENS.map((c, i) => (
              <div key={c.name} style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.625rem 0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                <span style={{ fontWeight: 900, color: ["#f59e0b","#9ca3af","#b45309"][i], minWidth: 20, textAlign: "center" }}>{["","",""][i]}</span>
                <div style={{ width: 32, height: 32, borderRadius: "50%", background: "rgba(79,70,229,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>{c.avatar}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: "0.8rem" }}>{c.name}</div>
                  <div style={{ color: "var(--text-muted)", fontSize: "0.68rem" }}>{c.ward}</div>
                </div>
                <div style={{ color: "#f59e0b", fontWeight: 700, fontSize: "0.78rem" }}>{c.pts.toLocaleString()}</div>
              </div>
            ))}
          </div>

          {/* Volunteer missions */}
          <div className="card" style={{ padding: "1.25rem" }}>
            <h3 style={{ fontWeight: 700, fontSize: "0.85rem", marginBottom: "0.875rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}> Open Missions</h3>
            {MISSIONS.map(m => (
              <div key={m.title} style={{ padding: "0.875rem", borderRadius: 10, background: "rgba(16,185,129,0.06)", border: "1px solid rgba(16,185,129,0.18)", marginBottom: "0.625rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.3rem" }}>
                  <span style={{ fontSize: "1.1rem" }}>{m.icon}</span>
                  <span style={{ fontWeight: 700, fontSize: "0.82rem" }}>{m.title}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                  <span style={{ color: "var(--text-muted)", fontSize: "0.72rem" }}>{m.date} · {m.slots}</span>
                  <span style={{ color: "#10b981", fontWeight: 700, fontSize: "0.75rem" }}>+{m.reward}pts</span>
                </div>
                <button className="btn btn-success btn-sm" style={{ width: "100%", justifyContent: "center", fontSize: "0.75rem" }}>Join Mission</button>
              </div>
            ))}
          </div>

          {/* User's ward info */}
          {user && (
            <div style={{ padding: "1rem", background: "rgba(79,70,229,0.07)", border: "1px solid rgba(79,70,229,0.18)", borderRadius: 12 }}>
              <div style={{ fontWeight: 700, fontSize: "0.82rem", marginBottom: "0.5rem" }}> Your Ward</div>
              <div style={{ color: "var(--text-secondary)", fontSize: "0.78rem", lineHeight: 1.6 }}>
                {user.ward || "Ward 14, Pune"}<br />
                <span style={{ color: "#10b981" }}>● 3 active discussions</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create Post Modal */}
      {showCreate && (
        <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }} onClick={() => setShowCreate(false)}>
          <div className="glass-card animate-scale-in" style={{ maxWidth: 520, width: "100%", padding: "2rem" }} onClick={e => e.stopPropagation()}>
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.2rem", marginBottom: "1.25rem" }}> Create Community Post</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div><label className="label">Title *</label><input className="input" value={newPost.title} onChange={e => setNewPost(prev => ({ ...prev, title: e.target.value }))} placeholder="What's the issue or topic?" autoFocus /></div>
              <div><label className="label">Category</label>
                <select className="select" value={newPost.category} onChange={e => setNewPost(prev => ({ ...prev, category: e.target.value }))}>
                  {["Infrastructure","Water","Electricity","Sanitation","Environment","Health","General"].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div><label className="label">Content *</label><textarea className="input textarea" value={newPost.content} onChange={e => setNewPost(prev => ({ ...prev, content: e.target.value }))} placeholder="Describe the issue, request, or discussion topic in detail…" style={{ minHeight: 120 }} /></div>
              <div style={{ display: "flex", gap: "0.75rem" }}>
                <button onClick={() => setShowCreate(false)} className="btn btn-secondary" style={{ flex: 1, justifyContent: "center" }}>Cancel</button>
                <button onClick={() => setShowCreate(false)} className="btn btn-primary" style={{ flex: 2, justifyContent: "center" }} disabled={!newPost.title || !newPost.content}> Post to Community</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
