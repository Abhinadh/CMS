"use client";

import React, { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

function ConfigCard({ config, onSave }: { config: any, onSave: (key: string, val: string, desc: string) => Promise<void> }) {
  const [val, setVal] = useState(config.value);

  useEffect(() => {
    setVal(config.value);
  }, [config.value]);

  return (
    <div className="p-4 rounded-xl bg-slate-950/30 border border-white/5 space-y-2">
      <div className="flex justify-between items-center">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
          {config.key.replace(/_/g, " ")}
        </label>
        <span className="text-[9px] font-mono text-slate-600">version {config.version}</span>
      </div>
      <p className="text-[10px] text-slate-500">{config.description}</p>
      
      <div className="flex gap-3 mt-2">
        {config.key === "allow_user_registration" ? (
          <select
            value={val}
            onChange={(e) => setVal(e.target.value)}
            className="glass-input w-full px-3 py-2 rounded-xl text-xs"
          >
            <option value="true" className="bg-slate-900">True</option>
            <option value="false" className="bg-slate-900">False</option>
          </select>
        ) : (
          <input
            type="text"
            value={val}
            onChange={(e) => setVal(e.target.value)}
            className="glass-input w-full px-3 py-2 rounded-xl text-xs"
          />
        )}
        <button
          onClick={() => onSave(config.key, val, config.description || "")}
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
        >
          Save
        </button>
      </div>
    </div>
  );
}

export function SystemSettingsModule() {
  const [loading, setLoading] = useState(true);
  const [systemConfigs, setSystemConfigs] = useState<any[]>([]);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await apiFetch("/api/system-configs");
      setSystemConfigs(data.items || data || []);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveConfig = async (key: string, value: string, description?: string) => {
    setLoading(true);
    try {
      await apiFetch("/api/system-configs", {
        method: "POST",
        body: JSON.stringify({ key, value, description }),
      });
      alert("Configuration saved successfully!");
      await loadData();
    } catch (err: any) {
      alert(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel p-6 rounded-2xl shadow-xl max-w-2xl relative">
      {loading && (
        <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-10 rounded-2xl">
          <div className="text-indigo-400 font-medium text-sm animate-pulse">Saving...</div>
        </div>
      )}
      <h3 className="text-sm font-bold text-slate-200 mb-6 uppercase tracking-wider">Global Configuration Profiles</h3>
      
      <div className="space-y-5">
        {systemConfigs.map((config) => (
          <ConfigCard key={config.id} config={config} onSave={handleSaveConfig} />
        ))}
      </div>
    </div>
  );
}
