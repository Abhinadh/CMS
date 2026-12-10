import React, { useState, useEffect } from "react";
import { Blocks } from "lucide-react";
import { apiFetch } from "@/lib/api";

export function CmsModulesModule() {
  const [modules, setModules] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const loadModules = async () => {
    setLoading(true);
    try {
      const res = await apiFetch("/api/settings/modules");
      setModules(res.items || res || []);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadModules();
  }, []);

  const toggleModuleStatus = async (moduleId: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === "ACTIVE" ? "INACTIVE" : "ACTIVE";
      await apiFetch(`/api/settings/modules/${moduleId}/status`, {
        method: "PUT",
        body: JSON.stringify({ status: newStatus }),
      });
      await loadModules();
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-400">
        Loading modules...
      </div>
    );
  }

  return (
    <div className="glass-panel p-6 rounded-2xl shadow-xl">
      <h3 className="text-sm font-bold text-slate-200 mb-6 uppercase tracking-wider">CMS Module Configuration Registry</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {modules.map((m) => (
          <div key={m.id} className="glass-panel p-5 rounded-2xl relative overflow-hidden">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400">
                <Blocks className="w-6 h-6" />
              </div>
              <span className={`text-[9px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
                m.status === "ACTIVE"
                  ? "bg-emerald-950/50 border border-emerald-500/20 text-emerald-400"
                  : "bg-slate-900 border border-white/5 text-slate-400"
              }`}>
                {m.status}
              </span>
            </div>

            <h4 className="text-sm font-bold text-slate-100 font-sans">{m.name}</h4>
            <span className="text-[9px] font-mono text-slate-500 mt-1 block">slug: {m.slug}</span>
            <p className="text-xs text-slate-400 mt-3 leading-relaxed min-h-[48px]">{m.description}</p>

            <div className="border-t border-white/5 pt-4 mt-4 flex items-center justify-between">
              <span className="text-[10px] font-mono text-slate-500">v{m.version}</span>
              
              <button
                onClick={() => toggleModuleStatus(m.id, m.status)}
                className={`text-xs px-3.5 py-1.5 rounded-lg border font-semibold transition cursor-pointer ${
                  m.status === "ACTIVE"
                    ? "bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20"
                    : "bg-indigo-600 border-indigo-500 text-white hover:bg-indigo-500"
                }`}
              >
                {m.status === "ACTIVE" ? "Deactivate" : "Activate"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
