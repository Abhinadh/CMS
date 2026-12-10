import React from 'react';

interface MigrationHistoryProps {
  schemaStatus: any;
}

export default function MigrationHistory({ schemaStatus }: MigrationHistoryProps) {
  if (!schemaStatus || !schemaStatus.history) return null;

  return (
    <div className="pt-4 border-t border-white/5">
      <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-400 mb-3">Schema Alteration Migrations Logs</h4>
      <div className="space-y-2">
        {schemaStatus.history.map((hist: any) => (
          <div key={hist.id} className="p-3 bg-slate-950/30 border border-white/5 rounded-xl flex items-start justify-between text-[10px]">
            <div>
              <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold font-mono border ${
                hist.status === "SUCCESS"
                  ? "bg-emerald-950/50 border-emerald-500/20 text-emerald-400"
                  : "bg-red-950/50 border-red-500/20 text-red-400"
              }`}>
                {hist.status}
              </span>
              <pre className="mt-2 p-2 bg-slate-950 rounded font-mono text-[8px] text-slate-400 whitespace-pre-wrap overflow-x-auto max-w-lg">
                {hist.sql}
              </pre>
            </div>
            <span className="text-slate-500 text-[9px]">{new Date(hist.executedAt).toLocaleString()}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
