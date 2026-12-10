"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Blocks,
  LayoutDashboard,
  Users,
  Shield,
  Sliders,
  Database,
  Menu,
  FileText,
  Settings,
  History,
  LogOut,
  Sparkles
} from "lucide-react";

import * as LucideIcons from "lucide-react";
import { logout, apiFetch } from "@/lib/api";

const CMS_NAME = process.env.NEXT_PUBLIC_CMS_NAME || "Core CMS";

const iconMap: Record<string, any> = {
  LayoutDashboard: LucideIcons.LayoutDashboard,
  Users: LucideIcons.Users,
  Shield: LucideIcons.Shield,
  Sliders: LucideIcons.Sliders,
  Database: LucideIcons.Database,
  Menu: LucideIcons.Menu,
  FileText: LucideIcons.FileText,
  Blocks: LucideIcons.Blocks,
  Settings: LucideIcons.Settings,
  History: LucideIcons.History,
};

function resolveIcon(iconName: string | null) {
  const IconComponent = iconName ? iconMap[iconName] : null;
  const Icon = IconComponent || LucideIcons.Blocks;
  return <Icon className="w-4 h-4" />;
}

export function AdminSidebar() {
  const pathname = usePathname();
  const [navItems, setNavItems] = useState<any[]>([]);
  const [userProfile, setUserProfile] = useState({
    name: "Admin User",
    email: "admin@vista.com",
    initials: "AD"
  });
  const [loading, setLoading] = useState(true);

  const handleLogout = () => {
    void logout().finally(() => { window.location.href = "/"; });
  };

  useEffect(() => {
    const loadSidebar = async () => {
      try {
        const profile = await apiFetch("/api/auth/profile");
        if (profile) {
          const firstName = profile.firstName || "";
          const lastName = profile.lastName || "";
          setUserProfile({
            name: `${firstName} ${lastName}`.trim() || "Admin User",
            email: profile.email || "admin@vista.com",
            initials: `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase() || "AD"
          });
        }

        const data = await apiFetch("/api/menus/admin-sidebar/tree");
        setNavItems(data || []);
      } catch (err) {
        console.error("Failed to load sidebar navigation from database:", err);
      } finally {
        setLoading(false);
      }
    };

    loadSidebar();
  }, []);

  return (
    <aside className="w-full md:w-64 bg-slate-950/70 border-r border-white/5 backdrop-blur-md flex flex-col justify-between shrink-0 z-20">
      <div>
        <div className="p-6 border-b border-white/5 flex items-center gap-3">
          <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400 border border-indigo-500/20">
            <LucideIcons.Blocks className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-white text-base tracking-tight leading-none font-sans">{CMS_NAME}</h2>
            <span className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">Admin console</span>
          </div>
        </div>

        <nav className="p-4 space-y-1.5">
          {loading ? (
            <div className="p-4 text-slate-500 text-xs animate-pulse">Loading navigation...</div>
          ) : (
            navItems.map((item) => {
              const isActive = pathname === item.route || (item.route !== "/admin" && pathname?.startsWith(item.route));
              return (
                <Link
                  key={item.id}
                  href={item.route}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all cursor-pointer ${isActive
                      ? "bg-indigo-500/15 border-l-2 border-indigo-500 text-indigo-300 font-medium"
                      : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
                    }`}
                >
                  {resolveIcon(item.icon)}
                  <span>{item.title}</span>
                </Link>
              );
            })
          )}
        </nav>
      </div>

      <div className="p-4 border-t border-white/5 bg-slate-950/40">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center font-bold text-sm text-indigo-300">
              {userProfile.initials}
            </div>
            <div>
              <p className="text-xs font-bold text-slate-200">{userProfile.name}</p>
              <p className="text-[10px] text-slate-500 font-mono">{userProfile.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            title="Sign out"
          >
            <LucideIcons.LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
