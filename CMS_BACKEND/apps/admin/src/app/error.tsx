"use client";

import React, { useEffect } from "react";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("CMS Client-Side Error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 text-slate-100 font-sans">
      <div className="glass-panel w-full max-w-lg p-8 rounded-2xl shadow-2xl border border-red-500/20 relative overflow-hidden text-center">
        <div className="w-16 h-16 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 text-red-400">
          <AlertTriangle className="w-8 h-8 animate-pulse" />
        </div>

        <h2 className="text-2xl font-bold tracking-tight text-white mb-2">
          An Unexpected Error Occurred
        </h2>
        <p className="text-sm text-slate-400 mb-6 max-w-sm mx-auto">
          The application encountered a problem while rendering this view. You can retry or navigate back to the dashboard.
        </p>

        {error?.message && (
          <div className="p-3 bg-slate-900/80 border border-white/5 rounded-xl text-xs text-red-300 font-mono text-left mb-6 overflow-x-auto max-h-32">
            {error.message}
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => reset()}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-medium text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-500/20"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </button>
          <a
            href="/admin"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 font-medium text-sm flex items-center justify-center gap-2 transition-all"
          >
            <Home className="w-4 h-4" />
            Admin Dashboard
          </a>
        </div>
      </div>
    </div>
  );
}
