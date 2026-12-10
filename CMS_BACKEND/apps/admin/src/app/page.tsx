"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Blocks, Lock, Mail, AlertCircle } from "lucide-react";
import { apiFetch } from "@/lib/api";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";
const CMS_NAME = process.env.NEXT_PUBLIC_CMS_NAME || "Core CMS";

export default function CmsLogin() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginEmail, setLoginEmail] = useState(process.env.NEXT_PUBLIC_DEFAULT_ADMIN_EMAIL || "");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    apiFetch("/api/auth/profile").then((profile) => {
      if (profile?.permissions?.includes("admin.access")) {
        setIsLoggedIn(true);
        router.push("/admin");
      }
    }).catch(() => undefined);
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Invalid credentials");
      }
      if (!json.data?.user?.permissions?.includes("admin.access")) {
        throw new Error("Access Denied: You do not have permission to access the Admin Console.");
      }
      setIsLoggedIn(true);
      router.push("/admin");
    } catch (err: any) {
      setLoginError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (isLoggedIn) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4">
        <div className="text-slate-400 font-mono text-sm animate-pulse">Redirecting to Admin Console...</div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="glass-panel w-full max-w-md p-8 rounded-2xl shadow-2xl relative overflow-hidden">
        <div className="absolute -top-12 -left-12 w-32 h-32 bg-indigo-600/25 rounded-full blur-2xl"></div>
        <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-purple-600/20 rounded-full blur-2xl"></div>

        <div className="flex flex-col items-center mb-8 relative z-10">
          <div className="p-3 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-2xl shadow-lg mb-4 text-white">
            <Blocks className="w-8 h-8 animate-pulse" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">{CMS_NAME}</h1>
          <p className="text-sm text-slate-200 mt-2">Configurable content management</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5 relative z-10">
          {loginError && (
            <div className="p-3 rounded-lg bg-red-950/40 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-200 uppercase tracking-wider mb-2">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <Mail className="w-4 h-4" />
              </span>
              <input
                id="login-email"
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="glass-input w-full pl-10 pr-4 py-3 rounded-xl text-sm"
                placeholder="administrator@example.com"
                autoComplete="username"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-200 uppercase tracking-wider mb-2">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <Lock className="w-4 h-4" />
              </span>
              <input
                id="login-password"
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="glass-input w-full pl-10 pr-4 py-3 rounded-xl text-sm placeholder:text-slate-400"
                autoComplete="current-password"
                required
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            id="btn-login-submit"
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold py-3 rounded-xl transition duration-200 shadow-lg shadow-indigo-500/10 cursor-pointer disabled:opacity-55"
          >
            {loading ? "Authenticating..." : "Sign In to Console"}
          </button>
        </form>

        <div className="text-center mt-6 text-xs text-slate-500 relative z-10 border-t border-white/5 pt-4">
          <span className="bg-slate-900 px-2 py-1 rounded text-[10px] uppercase font-mono text-indigo-400 border border-indigo-500/10">Active Org Connection</span>
        </div>
      </div>
    </main>
  );
}
