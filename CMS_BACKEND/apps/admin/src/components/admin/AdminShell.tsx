"use client";

import React, { useEffect, useState } from "react";
import { AdminSidebar } from "./AdminSidebar";
import { apiFetch, logout } from "@/lib/api";
import { useRouter } from "next/navigation";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    setMounted(true);
    apiFetch("/api/auth/profile")
      .then((profile) => {
        if (!profile?.permissions?.includes("admin.access")) {
          void logout();
          router.replace("/");
          return;
        }
        setIsAuthenticated(true);
      })
      .catch(() => router.replace("/"));
  }, [router]);

  if (!mounted || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col font-sans">
        {/* Simple loading state */}
      </div>
    );
  }

  return (
    <div className="dark admin-shell min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row font-sans overflow-hidden">
      <AdminSidebar />
      <main className="flex-1 h-screen overflow-y-auto relative">
        <div className="absolute inset-0 bg-[url(&quot;data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E&quot;)] opacity-[0.015] pointer-events-none mix-blend-overlay"></div>
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/20 rounded-full blur-[120px] pointer-events-none opacity-50"></div>
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-violet-600/10 rounded-full blur-[150px] pointer-events-none opacity-50"></div>
        
        <div className="relative z-10 w-full p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
