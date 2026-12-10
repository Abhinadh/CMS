import React from "react";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  colorClass: "indigo" | "purple" | "pink" | "emerald" | "slate" | "amber" | "rose" | "blue" | "cyan";
}

const colorMap = {
  indigo: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  purple: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  pink: "bg-pink-500/10 text-pink-400 border-pink-500/20",
  emerald: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  slate: "bg-slate-500/10 text-slate-400 border-slate-500/20",
  amber: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  rose: "bg-rose-500/10 text-rose-400 border-rose-500/20",
  blue: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  cyan: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
};

export function StatCard({ title, value, icon: Icon, colorClass }: StatCardProps) {
  const colorStyles = colorMap[colorClass];

  return (
    <div className="glass-panel p-5 rounded-2xl shadow-xl flex items-center gap-4">
      <div className={`p-3.5 rounded-xl border ${colorStyles}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <span className="text-xs text-slate-400 font-medium">{title}</span>
        <h3 className="text-2xl font-bold text-white mt-1">{value}</h3>
      </div>
    </div>
  );
}
