"use client";

import React, { useEffect, useState } from "react";
import { Users, Shield, Blocks, Sliders, ToggleRight, ToggleLeft } from "lucide-react";
import { StatCard } from "@/components/admin/StatCard";
import { apiFetch, apiFetchPaginated } from "@/lib/api";

export function DashboardModule() {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [collectionsCount, setCollectionsCount] = useState(0);
  const [featureFlags, setFeatureFlags] = useState<any[]>([]);
  const [modules, setModules] = useState<any[]>([]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [usersData, rolesData, collsRes, flagsData, modsData] = await Promise.all([
        apiFetch("/api/users"),
        apiFetch("/api/roles"),
        apiFetchPaginated("/api/metadata/collections?limit=1"),
        apiFetch("/api/feature-flags"),
        apiFetch("/api/settings/modules"),
      ]);

      setUsers(usersData.items || usersData || []);
      setRoles(rolesData.items || rolesData || []);
      setCollectionsCount(collsRes.meta?.total || 0);
      setFeatureFlags(flagsData.items || flagsData || []);
      setModules(modsData.items || modsData || []);
    } catch (err: any) {
      console.error("Failed to load dashboard data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const toggleFeatureFlag = async (flagId: string, currentVal: boolean, key: string, version: number) => {
    try {
      await apiFetch(`/api/feature-flags/${flagId}`, {
        method: "PUT",
        body: JSON.stringify({ key, isEnabled: !currentVal, version }),
      });
      await loadData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-400">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="System Users" value={users.length} icon={Users} colorClass="indigo" />
        <StatCard title="Access Roles" value={roles.length} icon={Shield} colorClass="purple" />
        <StatCard title="Dynamic Collections" value={collectionsCount} icon={Blocks} colorClass="pink" />
        <StatCard 
          title="Feature Flags" 
          value={`${featureFlags.filter((f) => f.isEnabled).length} / ${featureFlags.length}`} 
          icon={Sliders} 
          colorClass="emerald" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel p-6 rounded-2xl shadow-xl">
          <h3 className="text-sm font-bold text-slate-200 mb-4 uppercase tracking-wider">CMS Module Core Setup</h3>
          <div className="space-y-3">
            {modules.map((m) => (
              <div key={m.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-950/30 border border-white/5">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-500/5 border border-indigo-500/10 rounded-lg text-indigo-400 text-xs font-semibold">
                    {m.slug.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-200">{m.name}</p>
                    <span className="text-[9px] font-mono text-slate-500">slug: {m.slug}</span>
                  </div>
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold font-mono ${
                  m.status === "ACTIVE"
                    ? "bg-emerald-950/40 border border-emerald-500/20 text-emerald-400"
                    : "bg-slate-900 border border-white/5 text-slate-500"
                }`}>
                  {m.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-200 mb-4 uppercase tracking-wider">Infrastructure Flags</h3>
            <div className="space-y-4">
              {featureFlags.map((flag) => (
                <div key={flag.id} className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950/30 border border-white/5">
                  <div>
                    <p className="text-xs font-bold text-slate-200">{flag.key}</p>
                    <p className="text-[10px] text-slate-500 mt-1">{flag.description}</p>
                  </div>
                  <button
                    onClick={() => toggleFeatureFlag(flag.id, flag.isEnabled, flag.key, flag.version)}
                    className="text-slate-400 hover:text-white transition cursor-pointer"
                  >
                    {flag.isEnabled ? (
                      <ToggleRight className="w-8 h-8 text-indigo-400" />
                    ) : (
                      <ToggleLeft className="w-8 h-8 text-slate-600" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
