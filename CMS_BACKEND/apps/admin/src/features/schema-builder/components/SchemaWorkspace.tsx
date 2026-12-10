import type { useSchemaBuilderController } from "../useSchemaBuilderController";
import { History, Plus, Edit2, Trash2, Database, GitMerge, Play, RefreshCw } from "lucide-react";
import { OPTION_FIELD_TYPES, getFieldOptions } from "../schemaBuilderUtils";
import { Pagination } from "../../../components/ui/pagination";
import { CollectionApiDocs } from "./CollectionApiDocs";
import dynamic from "next/dynamic";
const FieldEditor = dynamic(() => import("./FieldEditor"), { loading: () => <div className="p-4 text-xs text-indigo-400 animate-pulse">Loading Field Editor...</div> });
const RelationshipEditor = dynamic(() => import("./RelationshipEditor"), { loading: () => <div className="p-4 text-xs text-indigo-400 animate-pulse">Loading Relationship Editor...</div> });
const PreviewPanel = dynamic(() => import("./PreviewPanel"), { loading: () => <div className="p-4 text-xs text-indigo-400 animate-pulse">Loading Preview...</div> });
const MigrationHistory = dynamic(() => import("./MigrationHistory"), { loading: () => <div className="p-4 text-xs text-indigo-400 animate-pulse">Loading History...</div> });

type Controller = ReturnType<typeof useSchemaBuilderController>;

export function SchemaWorkspace({ controller }: { controller: Controller }) {
  const {
    collections,
    allCollections,
    collectionsPage,
    setCollectionsPage,
    collectionsTotalPages,
    selectedCollectionId,
    setSelectedCollectionId,
    selectedCollectionDetail,
    sqlPreview,
    schemaStatus,
    isCreatingNewTable,
    setIsCreatingNewTable,
    newTableForm,
    setNewTableForm,
    newTableFields,
    setNewTableFields,
    setShowEditCollectionModal,
    setEditCollectionForm,
    setShowFieldModal,
    setEditingField,
    setFieldForm,
    setShowRelationModal,
    setShowIndexModal,
    setShowValidationModal,
    setSelectedFieldId,
    activeTab,
    handleDeleteCollection,
    handleDeleteField,
    addFieldRow,
    removeFieldRow,
    updateFieldRow,
    handleBuildAndCreateSchema,
    handleDeleteIndex,
    handleDeleteRelationship,
    handleDeleteValidation,
    handleBuildTable,
    handleRebuildTable,
    handleSyncSchema,
  } = controller;

  return (
    <>
          {activeTab === "schema-builder" && (
            <>
              {isCreatingNewTable ? (
                <div className="glass-panel p-6 rounded-2xl shadow-xl space-y-6">
                  {/* Header */}
                  <div className="flex items-center justify-between border-b border-white/5 pb-4">
                    <div>
                      <h2 className="text-base font-bold text-slate-200">Design & Build New PostgreSQL Table</h2>
                      <p className="text-[10px] text-slate-400 mt-1">Configure metadata collections, add columns, set constraints, define foreign key relations, and construct the physical table.</p>
                    </div>
                    <button
                      onClick={() => setIsCreatingNewTable(false)}
                      className="px-4 py-2 border border-white/5 hover:border-white/10 rounded-xl text-xs text-slate-400 hover:text-slate-200 transition cursor-pointer font-semibold"
                    >
                      Cancel
                    </button>
                  </div>

                  {/* Table Metadata Row */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">Collection Name (e.g. Products)</label>
                      <input
                        type="text"
                        value={newTableForm.name}
                        onChange={(e) => {
                          const val = e.target.value;
                          const slug = val.toLowerCase().replace(/[^a-z0-9]/g, "_");
                          setNewTableForm({
                            ...newTableForm,
                            name: val,
                            slug: slug,
                            tableName: slug
                          });
                        }}
                        placeholder="e.g. Products"
                        className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">URL API Slug</label>
                      <input
                        type="text"
                        value={newTableForm.slug}
                        onChange={(e) => setNewTableForm({ ...newTableForm, slug: e.target.value })}
                        placeholder="e.g. products"
                        className="glass-input w-full px-3 py-2 rounded-xl text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">PostgreSQL Table Name</label>
                      <input
                        type="text"
                        value={newTableForm.tableName}
                        onChange={(e) => setNewTableForm({ ...newTableForm, tableName: e.target.value })}
                        placeholder="e.g. products"
                        className="glass-input w-full px-3 py-2 rounded-xl text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">Table Description</label>
                    <input
                      type="text"
                      value={newTableForm.description}
                      onChange={(e) => setNewTableForm({ ...newTableForm, description: e.target.value })}
                      placeholder="Enter short catalog overview details..."
                      className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                    />
                  </div>

                  {/* Dynamic Columns List */}
                  <div className="space-y-4 pt-4 border-t border-white/5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400">Define Table Fields</h3>
                      <button
                        onClick={addFieldRow}
                        className="px-3 py-1.5 bg-indigo-600/20 border border-indigo-500/30 hover:bg-indigo-600/35 text-indigo-300 rounded-xl text-[10px] font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Field Column Row</span>
                      </button>
                    </div>

                    <div className="space-y-3">
                      {newTableFields.map((field, idx) => (
                        <div key={idx} className="p-4 rounded-xl bg-slate-950/40 border border-white/5 flex flex-col gap-3 relative">
                          {/* Remove Row Button */}
                          {newTableFields.length > 1 && (
                            <button
                              onClick={() => removeFieldRow(idx)}
                              className="absolute top-4 right-4 text-slate-500 hover:text-red-400 transition"
                              title="Remove Field Row"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}

                          {/* Top inputs */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pr-8">
                            <div>
                              <label className="block text-[9px] uppercase font-bold tracking-wider text-slate-500 mb-1">Field Name (Snake_case)</label>
                              <input
                                type="text"
                                value={field.fieldName}
                                onChange={(e) => {
                                  const fieldName = e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "");
                                  const displayName = fieldName.split("_").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
                                  const prevExpected = (field.fieldName || "").split("_").map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
                                  updateFieldRow(idx, "fieldName", fieldName);
                                  if (!field.displayName || field.displayName === prevExpected) {
                                    updateFieldRow(idx, "displayName", displayName);
                                  }
                                }}
                                placeholder="e.g. product_price"
                                className="glass-input w-full px-2.5 py-1.5 rounded-lg text-xs font-mono"
                              />
                            </div>
                            <div>
                              <label className="block text-[9px] uppercase font-bold tracking-wider text-slate-500 mb-1">Display Label</label>
                              <input
                                type="text"
                                value={field.displayName}
                                onChange={(e) => updateFieldRow(idx, "displayName", e.target.value)}
                                placeholder="e.g. Product Price"
                                className="glass-input w-full px-2.5 py-1.5 rounded-lg text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-[9px] uppercase font-bold tracking-wider text-slate-500 mb-1">Field Type</label>
                              <select
                                value={field.fieldType}
                                onChange={(e) => updateFieldRow(idx, "fieldType", e.target.value)}
                                className="glass-input w-full px-2.5 py-1.5 rounded-lg text-xs"
                              >
                                {["TEXT", "TEXTAREA", "NUMBER", "BOOLEAN", "DATE", "DATETIME", "EMAIL", "PASSWORD", "JSON", "RICH_TEXT", "SELECT", "MULTI_SELECT", "UPLOAD", "RELATION"].map((t) => (
                                  <option key={t} value={t} className="bg-slate-900">{t}</option>
                                ))}
                              </select>
                            </div>
                          </div>

                          {/* Constraints and Relationship Sub-inputs */}
                          <div className="flex flex-wrap items-center gap-6 pt-1 text-[11px] text-slate-400">
                            <label className="flex items-center gap-2 select-none cursor-pointer">
                              <input
                                type="checkbox"
                                checked={field.required}
                                onChange={(e) => updateFieldRow(idx, "required", e.target.checked)}
                                className="rounded border-white/10 accent-indigo-500"
                              />
                              <span>Required (NOT NULL)</span>
                            </label>

                            <label className="flex items-center gap-2 select-none cursor-pointer">
                              <input
                                type="checkbox"
                                checked={field.unique}
                                onChange={(e) => updateFieldRow(idx, "unique", e.target.checked)}
                                className="rounded border-white/10 accent-indigo-500"
                              />
                              <span>Unique Constraint</span>
                            </label>

                            <label className="flex items-center gap-2 select-none cursor-pointer">
                              <input
                                type="checkbox"
                                checked={field.indexed}
                                onChange={(e) => updateFieldRow(idx, "indexed", e.target.checked)}
                                className="rounded border-white/10 accent-indigo-500"
                              />
                              <span>Single Column Index</span>
                            </label>

                            {/* SELECT/MULTI_SELECT options config */}
                            {OPTION_FIELD_TYPES.includes(field.fieldType) && (
                              <div className="w-full mt-2">
                                <label className="block text-[9px] uppercase font-bold text-indigo-300 mb-1">
                                  Select Options (comma-separated, e.g. PENDING, PASSED, FAILED)
                                </label>
                                <input
                                  type="text"
                                  value={field.optionsString || ""}
                                  onChange={(e) => updateFieldRow(idx, "optionsString", e.target.value)}
                                  placeholder="e.g. PENDING, PASSED, FAILED"
                                  className="glass-input w-full px-2.5 py-1.5 rounded-lg text-xs"
                                />
                              </div>
                            )}

                            {/* RELATION target config */}
                            {field.fieldType === "RELATION" && (
                              <div className="flex flex-wrap items-center gap-3 p-3 bg-indigo-950/15 border border-indigo-500/25 rounded-lg w-full mt-2">
                                <div>
                                  <label className="block text-[9px] uppercase font-bold text-indigo-300 mb-1">Target ForeignKey Collection</label>
                                  <select
                                    value={field.targetCollectionId}
                                    onChange={(e) => {
                                      const selectedId = e.target.value;
                                      const targetCol = allCollections.find(c => c.id === selectedId);
                                      updateFieldRow(idx, "targetCollectionId", selectedId);
                                      if (targetCol && !field.relationName) {
                                        updateFieldRow(idx, "relationName", `${newTableForm.slug}_${targetCol.slug}_rel`);
                                      }
                                    }}
                                    className="glass-input px-2 py-1 rounded text-xs bg-slate-900"
                                  >
                                    <option value="">-- Choose Target Table --</option>
                                    {allCollections.map((c) => (
                                      <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                  </select>
                                </div>
                                <div>
                                  <label className="block text-[9px] uppercase font-bold text-indigo-300 mb-1">Relation Type</label>
                                  <select
                                    value={field.relationType}
                                    onChange={(e) => updateFieldRow(idx, "relationType", e.target.value)}
                                    className="glass-input px-2 py-1 rounded text-xs bg-slate-900"
                                  >
                                    {["MANY_TO_ONE", "ONE_TO_MANY", "ONE_TO_ONE", "MANY_TO_MANY"].map((t) => (
                                      <option key={t} value={t}>{t}</option>
                                    ))}
                                  </select>
                                </div>
                                <div>
                                  <label className="block text-[9px] uppercase font-bold text-indigo-300 mb-1">ForeignKey Relation Name</label>
                                  <input
                                    type="text"
                                    value={field.relationName}
                                    onChange={(e) => updateFieldRow(idx, "relationName", e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
                                    placeholder="e.g. product_author"
                                    className="glass-input px-2 py-1 rounded text-xs font-mono bg-slate-900"
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Submission Actions */}
                  <div className="flex justify-end gap-3 border-t border-white/5 pt-4">
                    <button
                      onClick={() => setIsCreatingNewTable(false)}
                      className="px-5 py-2.5 border border-white/5 hover:border-white/10 rounded-xl text-xs text-slate-400 hover:text-slate-200 transition cursor-pointer font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleBuildAndCreateSchema}
                      className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-xs transition font-semibold cursor-pointer shadow-lg shadow-indigo-500/15"
                    >
                      Build & Create Table
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Collection list (Left Panel) */}
                  <div className="glass-panel p-6 rounded-2xl shadow-xl h-fit">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Collections</h3>
                      <button
                        onClick={() => {
                          setNewTableForm({ name: "", slug: "", tableName: "", description: "", icon: "Database" });
                          setNewTableFields([
                            { fieldName: "title", displayName: "Title", fieldType: "TEXT", required: true, unique: false, indexed: true, targetCollectionId: "", relationType: "MANY_TO_ONE", relationName: "" }
                          ]);
                          setIsCreatingNewTable(true);
                        }}
                        className="p-1 px-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10px] font-semibold flex items-center gap-1 cursor-pointer animate-pulse"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Create Table</span>
                      </button>
                    </div>

                    <div className="space-y-2">
                      {collections.length === 0 ? (
                        <p className="text-xs text-slate-500 py-4 text-center">No dynamic collections. Click Create Table to start.</p>
                      ) : (
                        collections.map((col) => (
                          <div
                            key={col.id}
                            className={`w-full flex items-center justify-between p-3 rounded-xl border transition ${
                              selectedCollectionId === col.id
                                ? "bg-indigo-950/25 border-indigo-500/50"
                                : "bg-slate-950/30 border-white/5 hover:border-white/10"
                            }`}
                          >
                            <button
                              onClick={() => setSelectedCollectionId(col.id)}
                              className="flex-1 text-left flex items-center gap-3 cursor-pointer"
                            >
                              <Database className="w-4 h-4 text-indigo-400" />
                              <div>
                                <p className="text-xs font-bold text-slate-200">{col.name}</p>
                                <span className="text-[9px] font-mono text-slate-500">table: {col.tableName}</span>
                              </div>
                            </button>
                            <div className="flex items-center gap-2">
                              <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded font-bold uppercase ${
                                col.status === "ACTIVE"
                                  ? "bg-emerald-950/50 border border-emerald-500/20 text-emerald-400"
                                  : "bg-slate-900 border border-white/5 text-slate-400"
                              }`}>
                                {col.status}
                              </span>
                              <button
                                onClick={() => handleDeleteCollection(col.id)}
                                className="p-1 text-slate-500 hover:text-red-400 rounded hover:bg-red-500/10 transition"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <Pagination
                      currentPage={collectionsPage}
                      totalPages={collectionsTotalPages}
                      onPageChange={setCollectionsPage}
                    />
                  </div>

                  {/* Fields and Operations (Right Panel) */}
                  <div className="glass-panel p-6 rounded-2xl shadow-xl lg:col-span-2 space-y-6">
                    {!selectedCollectionDetail ? (
                      <div className="flex flex-col items-center justify-center py-20 text-slate-500">
                        <Database className="w-12 h-12 text-slate-700 mb-3 animate-pulse" />
                        <p className="text-xs font-medium">Select a collection to manage its schema.</p>
                      </div>
                    ) : (
                      <>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/5 pb-4 gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <h2 className="text-base font-bold text-slate-200">{selectedCollectionDetail.name}</h2>
                              <span className={`text-[9px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
                                selectedCollectionDetail.status === "ACTIVE"
                                  ? "bg-emerald-950/40 border border-emerald-500/20 text-emerald-400"
                                  : "bg-amber-950/40 border border-amber-500/20 text-amber-400"
                              }`}>
                                Postgres: {selectedCollectionDetail.status}
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-400 mt-1">Slug: {selectedCollectionDetail.slug} | Table: {selectedCollectionDetail.tableName}</p>
                          </div>

                           <div className="flex flex-wrap gap-2">
                            <button
                              onClick={handleBuildTable}
                              disabled={selectedCollectionDetail.status === "ACTIVE"}
                              className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-[10px] px-3.5 py-2 rounded-xl transition cursor-pointer shadow-lg shadow-indigo-500/15 disabled:opacity-50"
                            >
                              <Play className="w-3 h-3" />
                              <span>Build Table</span>
                            </button>
                            <button
                              onClick={handleSyncSchema}
                              className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[10px] px-3.5 py-2 rounded-xl transition cursor-pointer shadow-lg shadow-emerald-500/15"
                            >
                              <GitMerge className="w-3 h-3" />
                              <span>Sync Schema</span>
                            </button>
                            <button
                              onClick={handleRebuildTable}
                              className="flex items-center gap-1 bg-amber-600 hover:bg-amber-500 text-white font-semibold text-[10px] px-3.5 py-2 rounded-xl transition cursor-pointer shadow-lg shadow-amber-500/15"
                            >
                              <RefreshCw className="w-3 h-3" />
                              <span>Rebuild (Purge)</span>
                            </button>
                            <button
                              onClick={() => {
                                setEditCollectionForm({
                                  name: selectedCollectionDetail.name,
                                  slug: selectedCollectionDetail.slug,
                                  description: selectedCollectionDetail.description || "",
                                  icon: selectedCollectionDetail.icon || "Database"
                                });
                                setShowEditCollectionModal(true);
                              }}
                              className="flex items-center gap-1 bg-white/5 border border-white/5 hover:border-white/10 text-slate-300 hover:text-white font-semibold text-[10px] px-3.5 py-2 rounded-xl transition cursor-pointer"
                            >
                              <Edit2 className="w-3 h-3" />
                              <span>Edit Details</span>
                            </button>
                          </div>
                        </div>

                        <CollectionApiDocs collection={selectedCollectionDetail} />

                        {/* Tabs inside collection manager */}
                        <div className="space-y-4">
                          {/* Fields Table */}
                          <FieldEditor 
                            fields={selectedCollectionDetail.fields} 
                            onAddClick={() => {
                              setEditingField(null);
                              setFieldForm({ fieldName: "", displayName: "", fieldType: "TEXT", required: false, unique: false, indexed: false, optionsString: "" });
                              setShowFieldModal(true);
                            }}
                            onEditField={(field: any) => {
                              setEditingField(field);
                              setFieldForm({
                                fieldName: field.fieldName,
                                displayName: field.displayName,
                                fieldType: field.fieldType,
                                required: field.required || false,
                                unique: field.unique || false,
                                indexed: field.indexed || false,
                                optionsString: getFieldOptions(field).join(", ")
                              });
                              setShowFieldModal(true);
                            }}
                            onDeleteField={handleDeleteField} 
                            onAddValidationClick={(id: string) => { setSelectedFieldId(id); setShowValidationModal(true); }} 
                            onDeleteValidation={handleDeleteValidation} 
                          />

                          {/* Relationships & Indexes */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-white/5">
                            {/* Custom Indexes list */}
                            <div>
                              <div className="flex items-center justify-between mb-3">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-400">Composite Indexes</h4>
                                <button
                                  onClick={() => setShowIndexModal(true)}
                                  className="text-[9px] bg-slate-900 border border-white/5 px-2 py-0.5 rounded text-indigo-300 hover:bg-slate-800"
                                >
                                  + Define
                                </button>
                              </div>
                              <div className="space-y-1.5">
                                {selectedCollectionDetail.indexes?.map((idx: any) => (
                                  <div key={idx.id} className="flex justify-between items-center p-2 rounded bg-slate-950/20 border border-white/5 text-[10px]">
                                    <span className="font-mono text-slate-300">
                                      {idx.indexType}: ({ (idx.fields as string[]).join(", ") })
                                    </span>
                                    <button onClick={() => handleDeleteIndex(idx.id)} className="text-slate-500 hover:text-red-400">
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Custom Relationships list */}
                            <RelationshipEditor
                              relationships={selectedCollectionDetail.sourceRelationships}
                              onAddClick={() => setShowRelationModal(true)}
                              onDeleteRelationship={handleDeleteRelationship}
                            />
                          </div>

                          {/* Live DDL SQL Preview panel */}
                          <PreviewPanel sqlPreview={sqlPreview} />

                          {/* Migrations History */}
                          <MigrationHistory schemaStatus={schemaStatus} />
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

    </>
  );
}
