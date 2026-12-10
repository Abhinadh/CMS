import React from 'react';
import { FileCode } from 'lucide-react';

interface PreviewPanelProps {
  sqlPreview: string;
}

export default function PreviewPanel({ sqlPreview }: PreviewPanelProps) {
  return (
    <div className="pt-4 border-t border-white/5">
      <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-400 mb-3 flex items-center gap-1.5">
        <FileCode className="w-4 h-4 text-indigo-300" />
        <span>Generated PostgreSQL DDL Schema Preview</span>
      </h4>
      <pre className="p-4 bg-slate-950/80 border border-white/5 rounded-xl font-mono text-[10px] text-indigo-200 overflow-x-auto leading-relaxed text-left border-l-4 border-l-indigo-500">
        {sqlPreview || "-- No fields defined yet"}
      </pre>
    </div>
  );
}
