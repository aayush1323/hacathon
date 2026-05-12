"use client";
import Link from "next/link";
import { useAuth } from "@/store/authContext";

export default function AuthNavButtons() {
  const { isAuthenticated, user, logout } = useAuth();

  if (isAuthenticated && user) {
    return (
      <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
        <span style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>
           {user.name.split(" ")[0]}
        </span>
        <Link
          href={user.role === "citizen" ? "/dashboard" : "/admin"}
          className="btn btn-primary btn-sm"
        >
          My Dashboard
        </Link>
        <button className="btn btn-ghost btn-sm" onClick={logout}>
          Sign Out
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", gap: "0.75rem" }}>
      <Link href="/login" className="btn btn-secondary btn-sm">
        Sign In
      </Link>
      <Link href="/register" className="btn btn-primary btn-sm">
        Get Started
      </Link>
    </div>
  );
}
