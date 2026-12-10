"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Database, Plus, Edit2, Trash2 } from "lucide-react";
import { apiFetch, apiFetchPaginated } from "@/lib/api";
import { RelationSelect } from "./components/RelationSelect";
import { Pagination } from "../../components/ui/pagination";

export function ContentManagerModule() {
  const [loading, setLoading] = useState(true);
  const [collections, setCollections] = useState<any[]>([]);
  const [collectionsPage, setCollectionsPage] = useState(1);
  const [collectionsTotalPages, setCollectionsTotalPages] = useState(1);
  const [selectedContentColId, setSelectedContentColId] = useState("");
  const [contentRecords, setContentRecords] = useState<any[]>([]);
  const [recordsPage, setRecordsPage] = useState(1);
  const [recordsTotalPages, setRecordsTotalPages] = useState(1);
  
  const [showContentModal, setShowContentModal] = useState(false);
  const [editingContentRecord, setEditingContentRecord] = useState<any>(null);
  const [contentFormState, setContentFormState] = useState<any>({});

  const loadCollections = useCallback(async (page: number) => {
    setLoading(true);
    try {
      const res = await apiFetchPaginated(`/api/metadata/collections?page=${page}&limit=12`);
      const colls = res.data?.items || res.data || [];
      setCollections(colls);

      const total = res.meta?.total || colls.length;
      setCollectionsTotalPages(Math.ceil(total / 12));
      
      if (colls.length > 0 && !selectedContentColId) {
        const activeCol = colls.find((c: any) => c.status === "ACTIVE");
        if (activeCol) {
          setSelectedContentColId(activeCol.id);
        }
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [selectedContentColId]);

  const loadContentRecords = useCallback(async (slug: string, page: number) => {
    setLoading(true);
    try {
      const res = await apiFetchPaginated(`/api/content/${slug}?page=${page}&limit=15`);
      const list = Array.isArray(res.data) ? res.data : res.data?.items || [];
      setContentRecords(list);

      const total = res.meta?.total || list.length;
      setRecordsTotalPages(Math.ceil(total / 15));
    } catch (err: any) {
      console.error(err);
      setContentRecords([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCollections(collectionsPage);
  }, [collectionsPage, loadCollections]);

  // Reset page to 1 when changing collections
  useEffect(() => {
    setRecordsPage(1);
  }, [selectedContentColId]);

  useEffect(() => {
    if (selectedContentColId) {
      const col = collections.find(c => c.id === selectedContentColId);
      if (col) {
        loadContentRecords(col.slug, recordsPage);
      }
    }
  }, [selectedContentColId, collections, recordsPage, loadContentRecords]);

  const handleSaveContentRecord = async () => {
    const col = collections.find(c => c.id === selectedContentColId);
    if (!col) return;
    setLoading(true);
    
    const payload = { ...contentFormState };
    col.fields?.forEach((f: any) => {
      if (f.fieldType === "JSON") {
        try {
          if (payload[f.fieldName] && payload[f.fieldName].trim() !== "") {
            payload[f.fieldName] = JSON.parse(payload[f.fieldName]);
          } else {
            payload[f.fieldName] = null;
          }
        } catch (e) {
          // If invalid JSON, let it fail at backend or keep as string
        }
      }
    });

    try {
      if (editingContentRecord) {
        await apiFetch(`/api/content/${col.slug}/${editingContentRecord.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch(`/api/content/${col.slug}`, {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      setShowContentModal(false);
      if (!editingContentRecord) {
        setRecordsPage(1);
      }
      await loadContentRecords(col.slug, editingContentRecord ? recordsPage : 1);
    } catch (err: any) {
      alert(`Save failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteContentRecord = async (id: string) => {
    const col = collections.find(c => c.id === selectedContentColId);
    if (!col) return;
    if (confirm("Are you sure you want to delete this record?")) {
      setLoading(true);
      try {
        await apiFetch(`/api/content/${col.slug}/${id}`, { method: "DELETE" });
        await loadContentRecords(col.slug, recordsPage);
      } catch (err: any) {
        alert(err.message);
        setLoading(false);
      }
    }
  };

  const activeCol = collections.find(c => c.id === selectedContentColId);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 relative">
      {loading && (
        <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-10 rounded-2xl">
          <div className="text-indigo-400 font-medium text-sm animate-pulse">Syncing...</div>
        </div>
      )}

      {/* Active collections list */}
      <div className="glass-panel p-6 rounded-2xl shadow-xl h-fit lg:col-span-1">
        <h3 className="text-sm font-bold text-slate-200 mb-4 uppercase tracking-wider">Content Tables</h3>
        <div className="space-y-2">
          {collections.filter(c => c.status === "ACTIVE").length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-4">No active PostgreSQL tables found. Build a table schema first.</p>
          ) : (
            collections.filter(c => c.status === "ACTIVE").map((col) => (
              <button
                key={col.id}
                onClick={() => setSelectedContentColId(col.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl border transition text-left cursor-pointer ${
                  selectedContentColId === col.id
                    ? "bg-indigo-950/25 border-indigo-500/50 text-indigo-300 font-bold"
                    : "bg-slate-950/30 border-white/5 hover:border-white/10 text-slate-400 hover:text-slate-200"
                }`}
              >
                <Database className="w-4 h-4 shrink-0" />
                <span className="truncate">{col.name}</span>
              </button>
            ))
          )}
        </div>
        <Pagination
          currentPage={collectionsPage}
          totalPages={collectionsTotalPages}
          onPageChange={setCollectionsPage}
        />
      </div>

      {/* Records list table */}
      <div className="glass-panel p-6 rounded-2xl shadow-xl lg:col-span-3 space-y-4">
        {!activeCol ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-500">
            <Database className="w-12 h-12 text-slate-700 mb-3 animate-pulse" />
            <p className="text-xs">Select an active collection table to edit dynamic rows.</p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div>
                <h2 className="text-base font-bold text-slate-200">{activeCol.name} Records</h2>
                <p className="text-[10px] text-slate-400 mt-1">Manage physical rows inside table "{activeCol.tableName}"</p>
              </div>
              <button
                onClick={() => {
                  setEditingContentRecord(null);
                  const initialForm: any = {};
                  activeCol.fields?.forEach((f: any) => {
                    if (f.fieldType === "BOOLEAN") {
                      initialForm[f.fieldName] = false;
                    } else if (f.fieldType === "JSON") {
                      initialForm[f.fieldName] = "{}";
                    } else {
                      initialForm[f.fieldName] = "";
                    }
                  });
                  setContentFormState(initialForm);
                  setShowContentModal(true);
                }}
                className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-4 py-2 rounded-xl cursor-pointer shadow-lg shadow-indigo-500/15"
              >
                <Plus className="w-4 h-4" />
                <span>Add Record</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-[11px] border-collapse font-sans">
                <thead>
                  <tr className="border-b border-white/5 text-slate-500 text-[10px] uppercase font-bold">
                    <th className="pb-3">ID</th>
                    {activeCol.fields?.map((f: any) => (
                      <th key={f.id} className="pb-3">{f.displayName}</th>
                    ))}
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-300">
                  {contentRecords.length === 0 ? (
                    <tr>
                      <td colSpan={(activeCol.fields?.length || 0) + 2} className="py-6 text-center text-slate-500">
                        No database rows found. Click Add Record to create one.
                      </td>
                    </tr>
                  ) : (
                    contentRecords.map((row) => (
                      <tr key={row.id} className="hover:bg-white/[0.01]">
                        <td className="py-3 font-mono text-slate-500 text-[10px] max-w-[100px] truncate" title={row.id}>
                          {row.id}
                        </td>
                        {activeCol.fields?.map((f: any) => {
                          const val = row[f.fieldName];
                          let displayVal = val === null || val === undefined ? "" : String(val);
                          if (f.fieldType === "BOOLEAN") {
                            displayVal = val ? "True" : "False";
                          } else if (f.fieldType === "JSON") {
                            displayVal = typeof val === "object" ? JSON.stringify(val) : String(val);
                          }
                          return (
                            <td key={f.id} className="py-3 max-w-[150px] truncate" title={displayVal}>
                              {displayVal}
                            </td>
                          );
                        })}
                        <td className="py-3 text-right">
                          <div className="flex justify-end gap-1.5">
                            <button
                              onClick={() => {
                                setEditingContentRecord(row);
                                const form: any = {};
                                activeCol.fields?.forEach((f: any) => {
                                  if (f.fieldType === "JSON") {
                                    form[f.fieldName] = typeof row[f.fieldName] === "object" ? JSON.stringify(row[f.fieldName], null, 2) : (row[f.fieldName] ?? "{}");
                                  } else {
                                    form[f.fieldName] = row[f.fieldName] ?? "";
                                  }
                                });
                                setContentFormState(form);
                                setShowContentModal(true);
                              }}
                              className="p-1 rounded bg-white/5 border border-white/5 hover:border-indigo-500/20 text-slate-400 hover:text-indigo-400 cursor-pointer"
                              title="Edit Row"
                            >
                              <Edit2 className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => handleDeleteContentRecord(row.id)}
                              className="p-1 rounded bg-white/5 border border-white/5 hover:border-red-500/20 text-slate-400 hover:text-red-400 cursor-pointer"
                              title="Delete Row"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <Pagination
              currentPage={recordsPage}
              totalPages={recordsTotalPages}
              onPageChange={setRecordsPage}
              className="mt-4"
            />
          </>
        )}
      </div>

      {showContentModal && activeCol && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-panel w-full max-w-md p-6 rounded-2xl shadow-2xl relative">
            <h3 className="text-sm font-bold text-slate-200 mb-4 uppercase tracking-wider">
              {editingContentRecord ? `Edit ${activeCol.name} Record` : `Add ${activeCol.name} Record`}
            </h3>
            <div className="space-y-4 max-h-96 overflow-y-auto pr-1 custom-scrollbar">
              {activeCol.fields?.map((f: any) => {
                const label = f.displayName || f.fieldName;
                const name = f.fieldName;
                
                if (f.fieldType === "BOOLEAN") {
                  return (
                    <label key={f.id} className="flex items-center gap-2 text-xs text-slate-300 py-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={!!contentFormState[name]}
                        onChange={(e) => setContentFormState({ ...contentFormState, [name]: e.target.checked })}
                        className="rounded border-white/10 accent-indigo-500"
                      />
                      <span>{label}</span>
                    </label>
                  );
                }
                
                if (f.fieldType === "TEXTAREA" || f.fieldType === "RICH_TEXT" || f.fieldType === "JSON") {
                  return (
                    <div key={f.id}>
                      <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">{label}</label>
                      <textarea
                        value={contentFormState[name] || ""}
                        onChange={(e) => setContentFormState({ ...contentFormState, [name]: e.target.value })}
                        className={`glass-input w-full px-3 py-2 rounded-xl text-xs ${f.fieldType === "JSON" ? "font-mono h-32" : "h-20"}`}
                      />
                    </div>
                  );
                }
                
                if (f.fieldType === "NUMBER") {
                  return (
                    <div key={f.id}>
                      <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">{label}</label>
                      <input
                        type="number"
                        value={contentFormState[name] ?? ""}
                        onChange={(e) => setContentFormState({ ...contentFormState, [name]: e.target.value === "" ? "" : Number(e.target.value) })}
                        className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                      />
                    </div>
                  );
                }

                if (f.fieldType === "DATE") {
                  return (
                    <div key={f.id}>
                      <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">{label}</label>
                      <input
                        type="date"
                        value={contentFormState[name] ? contentFormState[name].substring(0, 10) : ""}
                        onChange={(e) => setContentFormState({ ...contentFormState, [name]: e.target.value })}
                        className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                      />
                    </div>
                  );
                }

                if (f.fieldType === "DATETIME") {
                  return (
                    <div key={f.id}>
                      <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">{label}</label>
                      <input
                        type="datetime-local"
                        value={contentFormState[name] ? contentFormState[name].substring(0, 16) : ""}
                        onChange={(e) => setContentFormState({ ...contentFormState, [name]: e.target.value })}
                        className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                      />
                    </div>
                  );
                }

                if (f.fieldType === "RELATION") {
                  const relation = activeCol.sourceRelationships?.find((r: any) => 
                    r.relationName === name || `${r.relationName}_id` === name || r.id === name
                  );
                  const targetSlug = relation?.targetCollection?.slug;
                  if (targetSlug) {
                    return (
                      <div key={f.id}>
                        <RelationSelect
                          label={label}
                          targetSlug={targetSlug}
                          value={contentFormState[name] || ""}
                          onChange={(val) => setContentFormState({ ...contentFormState, [name]: val })}
                        />
                      </div>
                    );
                  }
                }

                return (
                  <div key={f.id}>
                    <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">{label}</label>
                    <input
                      type={f.fieldType === "PASSWORD" ? "password" : "text"}
                      value={contentFormState[name] || ""}
                      onChange={(e) => setContentFormState({ ...contentFormState, [name]: e.target.value })}
                      className="glass-input w-full px-3 py-2 rounded-xl text-xs font-mono"
                    />
                  </div>
                );
              })}
              {activeCol.sourceRelationships
                ?.filter((r: any) => r.relationType === "MANY_TO_ONE" || r.relationType === "ONE_TO_ONE")
                .map((r: any) => {
                  const name = r.relationName;
                  if (activeCol.fields?.some((f: any) => f.fieldName === name || f.fieldName === `${name}_id`)) {
                    return null;
                  }
                  return (
                    <div key={r.id}>
                      <RelationSelect
                        label={r.relationName}
                        targetSlug={r.targetCollection?.slug}
                        value={contentFormState[name] || ""}
                        onChange={(val) => setContentFormState({ ...contentFormState, [name]: val })}
                      />
                    </div>
                  );
                })}
            </div>
            <div className="flex justify-end gap-3 mt-6 border-t border-white/5 pt-4">
              <button
                onClick={() => setShowContentModal(false)}
                className="px-4 py-2 border border-white/5 hover:border-white/10 rounded-xl text-xs text-slate-400 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveContentRecord}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs text-white transition font-semibold cursor-pointer"
              >
                Save Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
