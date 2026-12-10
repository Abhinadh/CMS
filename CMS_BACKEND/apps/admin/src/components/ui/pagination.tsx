import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  className,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <div className={cn("flex items-center justify-between mt-4 pt-4 border-t border-white/5", className)}>
      <button
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage <= 1}
        className={cn(
          "p-1.5 rounded-lg border border-white/5 bg-slate-950/20 text-slate-400 hover:text-slate-200 transition select-none",
          currentPage <= 1 ? "opacity-40 cursor-not-allowed" : "cursor-pointer hover:border-white/10"
        )}
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      <span className="text-[10px] font-medium text-slate-400 font-mono select-none">
        Page <span className="text-indigo-400 font-bold">{currentPage}</span> of {totalPages}
      </span>

      <button
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage >= totalPages}
        className={cn(
          "p-1.5 rounded-lg border border-white/5 bg-slate-950/20 text-slate-400 hover:text-slate-200 transition select-none",
          currentPage >= totalPages ? "opacity-40 cursor-not-allowed" : "cursor-pointer hover:border-white/10"
        )}
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}
