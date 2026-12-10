"use client";

import React, { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

export function AuditLogsModule() {
  const [loading, setLoading] = useState(true);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await apiFetch("/api/audit-logs");
      setAuditLogs(data.items || data || []);
    } catch (err: any) {
      console.error("Failed to load audit logs", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="glass-panel p-6 rounded-2xl shadow-xl relative">
      {loading && (
        <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-10 rounded-2xl">
          <div className="text-indigo-400 font-medium text-sm animate-pulse">Loading Logs...</div>
        </div>
      )}

      <h3 className="text-sm font-bold text-slate-200 mb-6 uppercase tracking-wider">System Audit Trail logs</h3>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/5 text-slate-400 text-xs uppercase tracking-wider">
              <th className="pb-3 font-semibold">User Actor</th>
              <th className="pb-3 font-semibold">Operation Action</th>
              <th className="pb-3 font-semibold">Target Entity</th>
              <th className="pb-3 font-semibold">IP Address</th>
              <th className="pb-3 font-semibold">Timestamp</th>
              <th className="pb-3 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-slate-300 text-xs font-mono">
            {auditLogs.map((log) => (
              <tr key={log.id} className="hover:bg-white/[0.02] transition text-[11px]">
                <td className="py-3 text-slate-200 font-semibold">{log.user?.email || log.userId || "System"}</td>
                <td className="py-3">
                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold border ${
                    log.action.includes("CREATE")
                      ? "bg-emerald-950/40 border-emerald-500/20 text-emerald-400"
                      : log.action.includes("UPDATE") || log.action.includes("SYNC")
                      ? "bg-amber-950/40 border-amber-500/20 text-amber-400"
                      : log.action.includes("DELETE")
                      ? "bg-red-950/40 border-red-500/20 text-red-400"
                      : "bg-indigo-950/40 border-indigo-500/20 text-indigo-400"
                  }`}>
                    {log.action}
                  </span>
                </td>
                <td className="py-3 text-slate-400">
                  {log.entityName} {log.entityId && `(${log.entityId.substring(0, 8)})`}
                </td>
                <td className="py-3 text-slate-500">{log.ipAddress}</td>
                <td className="py-3 text-slate-500 font-sans">{new Date(log.createdAt).toLocaleString()}</td>
                <td className="py-3 text-right">
                  <button
                    onClick={() => {
                      const changes = [];
                      if (log.oldValues) {
                        changes.push(`Old Values: ${log.oldValues}`);
                      }
                      if (log.newValues) {
                        changes.push(`New Values: ${log.newValues}`);
                      }
                      alert(changes.length > 0 ? changes.join("\n\n") : "No value modifications logged");
                    }}
                    className="p-1 px-2.5 rounded bg-white/5 border border-white/5 hover:border-indigo-500/30 text-slate-400 hover:text-indigo-300 font-sans text-[10px] cursor-pointer"
                  >
                    Inspect
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
