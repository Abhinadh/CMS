"use client";

import React, { useState, useEffect, useRef } from "react";
import { ChevronDown, Search, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface RelationSelectProps {
  targetSlug: string;
  value: string;
  onChange: (value: string) => void;
  label: string;
}

export function RelationSelect({ targetSlug, value, onChange, label }: RelationSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [options, setOptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchOptions = async () => {
      setLoading(true);
      try {
        const res = await apiFetch(`/api/content/${targetSlug}?limit=100`);
        setOptions(res.items || res || []);
      } catch (err) {
        console.error("Failed to fetch relation options", err);
      } finally {
        setLoading(false);
      }
    };
    if (isOpen && options.length === 0) {
      fetchOptions();
    }
  }, [isOpen, targetSlug, options.length]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getDisplayLabel = (opt: any) => {
    if (!opt) return "";
    return opt.name || opt.title || opt.label || opt.email || opt.slug || opt.id;
  };

  const selectedOption = options.find((o) => o.id === value);
  const displayValue = selectedOption ? getDisplayLabel(selectedOption) : value ? value : "Select...";

  const filteredOptions = options.filter((opt) => {
    if (!search) return true;
    const lbl = String(getDisplayLabel(opt)).toLowerCase();
    return lbl.includes(search.toLowerCase());
  });

  return (
    <div className="relative" ref={dropdownRef}>
      <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">{label}</label>
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="glass-input w-full px-3 py-2 rounded-xl text-xs flex items-center justify-between cursor-pointer"
      >
        <span className="truncate">{displayValue}</span>
        <ChevronDown className="w-3 h-3 text-slate-400" />
      </div>

      {isOpen && (
        <div className="absolute z-[60] w-full mt-2 bg-slate-900 border border-white/10 rounded-xl shadow-2xl overflow-hidden backdrop-blur-md">
          <div className="p-2 border-b border-white/10 relative">
            <Search className="w-3 h-3 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              className="w-full bg-black/20 border border-white/5 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 outline-none focus:border-indigo-500/50"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
            />
          </div>
          <div className="max-h-48 overflow-y-auto custom-scrollbar">
            {loading ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="w-4 h-4 text-indigo-400 animate-spin" />
              </div>
            ) : filteredOptions.length === 0 ? (
              <div className="text-xs text-slate-500 text-center py-4">No records found.</div>
            ) : (
              filteredOptions.map((opt) => (
                <div
                  key={opt.id}
                  onClick={() => {
                    onChange(opt.id);
                    setIsOpen(false);
                    setSearch("");
                  }}
                  className={`px-3 py-2 text-xs cursor-pointer hover:bg-indigo-600 hover:text-white transition ${
                    opt.id === value ? "bg-indigo-600/20 text-indigo-300" : "text-slate-300"
                  }`}
                >
                  {getDisplayLabel(opt)}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
