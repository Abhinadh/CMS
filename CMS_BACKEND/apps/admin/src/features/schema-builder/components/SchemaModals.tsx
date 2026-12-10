import type { useSchemaBuilderController } from "../useSchemaBuilderController";
import { OPTION_FIELD_TYPES, getFieldOptions } from "../schemaBuilderUtils";

type Controller = ReturnType<typeof useSchemaBuilderController>;

export function SchemaModals({ controller }: { controller: Controller }) {
  const {
    users,
    allCollections,
    selectedCollectionId,
    selectedCollectionDetail,
    selectedContentColId,
    showContentModal,
    setShowContentModal,
    editingContentRecord,
    contentFormState,
    setContentFormState,
    relatedRecordsCache,
    showEditCollectionModal,
    setShowEditCollectionModal,
    editCollectionForm,
    setEditCollectionForm,
    showRoleModal,
    setShowRoleModal,
    roleForm,
    setRoleForm,
    showCollectionModal,
    setShowCollectionModal,
    collectionForm,
    setCollectionForm,
    showFieldModal,
    setShowFieldModal,
    editingField,
    setEditingField,
    fieldForm,
    setFieldForm,
    showDeleteFieldModal,
    setShowDeleteFieldModal,
    fieldToDelete,
    setFieldToDelete,
    showRelationModal,
    setShowRelationModal,
    relationForm,
    setRelationForm,
    showIndexModal,
    setShowIndexModal,
    indexForm,
    setIndexForm,
    showValidationModal,
    setShowValidationModal,
    validationForm,
    setValidationForm,
    handleCreateRole,
    handleCreateCollection,
    handleUpdateCollection,
    handleCreateField,
    handleUpdateField,
    executeDeleteField,
    handleSaveContentRecord,
    handleCreateIndex,
    handleCreateRelationship,
    handleCreateValidation,
  } = controller;

  return (
    <>
      {/* --- Modals for Collection & Schema Builders --- */}
      
      {/* 1. Collection Creation Modal */}
      {showCollectionModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-panel w-full max-w-sm p-6 rounded-2xl shadow-2xl relative">
            <h3 className="text-sm font-bold text-slate-200 mb-4 uppercase tracking-wider">Create Collection</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">Collection Name</label>
                <input
                  type="text"
                  value={collectionForm.name}
                  onChange={(e) => setCollectionForm({ ...collectionForm, name: e.target.value })}
                  placeholder="e.g. Products"
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">URL Slug</label>
                <input
                  type="text"
                  value={collectionForm.slug}
                  onChange={(e) => setCollectionForm({ ...collectionForm, slug: e.target.value.toLowerCase() })}
                  placeholder="e.g. products"
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">PostgreSQL Table Name</label>
                <input
                  type="text"
                  value={collectionForm.tableName}
                  onChange={(e) => setCollectionForm({ ...collectionForm, tableName: e.target.value.toLowerCase() })}
                  placeholder="e.g. products_tbl"
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">Description</label>
                <textarea
                  value={collectionForm.description}
                  onChange={(e) => setCollectionForm({ ...collectionForm, description: e.target.value })}
                  placeholder="Details about collection..."
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs h-16"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6 border-t border-white/5 pt-4">
              <button
                onClick={() => setShowCollectionModal(false)}
                className="px-4 py-2 border border-white/5 hover:border-white/10 rounded-xl text-xs text-slate-400 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateCollection}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs text-white transition font-semibold"
              >
                Save Collection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Field Creation Modal */}
      {showFieldModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-panel w-full max-w-sm p-6 rounded-2xl shadow-2xl relative">
            <h3 className="text-sm font-bold text-slate-200 mb-4 uppercase tracking-wider">
              {editingField ? "Edit Field Definition" : "Add Field Definition"}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">Field Name (Snake_case)</label>
                <input
                  type="text"
                  value={fieldForm.fieldName}
                  onChange={(e) => {
                    const fieldName = e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "");
                    const displayName = fieldName.split("_").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
                    const prevExpected = (fieldForm.fieldName || "").split("_").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
                    setFieldForm((prev) => ({
                      ...prev,
                      fieldName,
                      displayName: (!prev.displayName || prev.displayName === prevExpected) ? displayName : prev.displayName
                    }));
                  }}
                  placeholder="e.g. price_amount"
                  disabled={!!editingField}
                  className={`glass-input w-full px-3 py-2 rounded-xl text-xs font-mono ${editingField ? 'opacity-50 cursor-not-allowed' : ''}`}
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">Display Label</label>
                <input
                  type="text"
                  value={fieldForm.displayName}
                  onChange={(e) => setFieldForm({ ...fieldForm, displayName: e.target.value })}
                  placeholder="e.g. Price Amount"
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">Metadata Type</label>
                <select
                  value={fieldForm.fieldType}
                  onChange={(e) => setFieldForm({ ...fieldForm, fieldType: e.target.value })}
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                >
                  {["TEXT", "TEXTAREA", "NUMBER", "BOOLEAN", "DATE", "DATETIME", "EMAIL", "PASSWORD", "JSON", "RICH_TEXT", "SELECT", "MULTI_SELECT", "UPLOAD", "RELATION"].map((t) => (
                    <option key={t} value={t} className="bg-slate-900">{t}</option>
                  ))}
                </select>
              </div>
              {OPTION_FIELD_TYPES.includes(fieldForm.fieldType) && (
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">
                    Select Options (comma-separated, e.g. PENDING, PASSED, FAILED)
                  </label>
                  <input
                    type="text"
                    value={fieldForm.optionsString}
                    onChange={(e) => setFieldForm({ ...fieldForm, optionsString: e.target.value })}
                    placeholder="e.g. PENDING, PASSED, FAILED"
                    className="glass-input w-full px-3 py-2 rounded-xl text-xs font-mono"
                  />
                  <p className="mt-1 text-[9px] text-slate-500">At least one option is required.</p>
                </div>
              )}
              <div className="flex flex-col gap-2 pt-2">
                <label className="flex items-center gap-2 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={fieldForm.required}
                    onChange={(e) => setFieldForm({ ...fieldForm, required: e.target.checked })}
                    className="rounded border-white/10 accent-indigo-500"
                  />
                  <span>Mark as Required (NOT NULL)</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={fieldForm.unique}
                    onChange={(e) => setFieldForm({ ...fieldForm, unique: e.target.checked })}
                    className="rounded border-white/10 accent-indigo-500"
                  />
                  <span>Mark as Unique (UNIQUE Index)</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={fieldForm.indexed}
                    onChange={(e) => setFieldForm({ ...fieldForm, indexed: e.target.checked })}
                    className="rounded border-white/10 accent-indigo-500"
                  />
                  <span>Create Single Column Index</span>
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6 border-t border-white/5 pt-4">
              <button
                onClick={() => {
                  setShowFieldModal(false);
                  setEditingField(null);
                }}
                className="px-4 py-2 border border-white/5 hover:border-white/10 rounded-xl text-xs text-slate-400 transition"
              >
                Cancel
              </button>
              <button
                onClick={editingField ? handleUpdateField : handleCreateField}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs text-white transition font-semibold"
              >
                {editingField ? "Update Field" : "Save Field"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Field Deletion Choice Modal */}
      {showDeleteFieldModal && fieldToDelete && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-panel w-full max-w-md p-6 rounded-2xl shadow-2xl relative border border-white/10">
            <h3 className="text-sm font-bold text-slate-200 mb-2 uppercase tracking-wider">
              Delete Field: <span className="font-mono text-indigo-400 normal-case">{fieldToDelete.fieldName}</span>
            </h3>
            <p className="text-xs text-slate-400 mb-6">
              Choose how you want to remove this field. Removing a field will affect its availability in the CMS.
            </p>

            <div className="space-y-4">
              {/* Soft Delete Card */}
              <div 
                onClick={() => executeDeleteField(false)}
                className="p-4 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/10 cursor-pointer transition text-left group"
              >
                <div className="flex justify-between items-center mb-1">
                  <h4 className="text-xs font-semibold text-slate-200 group-hover:text-indigo-400 transition">
                    Soft Delete (Safe)
                  </h4>
                  <span className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest px-2 py-0.5 rounded-full bg-emerald-500/10">
                    Recommended
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Hides the field from the CMS platform. The physical database column and all existing data are kept completely untouched.
                </p>
              </div>

              {/* Hard Delete Card */}
              <div 
                onClick={() => {
                  if (confirm(`Warning: Hard deleting "${fieldToDelete.fieldName}" will drop the column physically and destroy all existing values in the column. This is permanent. Proceed?`)) {
                    executeDeleteField(true);
                  }
                }}
                className="p-4 rounded-xl border border-rose-500/20 bg-rose-500/[0.02] hover:bg-rose-500/[0.05] hover:border-rose-500/40 cursor-pointer transition text-left group"
              >
                <div className="flex justify-between items-center mb-1">
                  <h4 className="text-xs font-semibold text-slate-200 group-hover:text-rose-400 transition">
                    Hard Delete (Destructive)
                  </h4>
                  <span className="text-[9px] font-bold text-rose-500 uppercase tracking-widest px-2 py-0.5 rounded-full bg-rose-500/10">
                    Data Loss
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Permanently drops the physical column from the database using <code className="text-rose-400 font-mono text-[10px]">DROP COLUMN CASCADE</code>. All data in this column is permanently lost.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6 border-t border-white/5 pt-4">
              <button
                onClick={() => {
                  setShowDeleteFieldModal(false);
                  setFieldToDelete(null);
                }}
                className="px-4 py-2 border border-white/5 hover:border-white/10 rounded-xl text-xs text-slate-400 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Index Creator Modal */}
      {showIndexModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-panel w-full max-w-sm p-6 rounded-2xl shadow-2xl relative">
            <h3 className="text-sm font-bold text-slate-200 mb-4 uppercase tracking-wider">Define Composite Index</h3>
            <div className="space-y-4 text-left">
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-2">Select Fields to Include</label>
                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {selectedCollectionDetail.fields?.map((f: any) => (
                    <label key={f.id} className="flex items-center gap-2 text-xs text-slate-300">
                      <input
                        type="checkbox"
                        checked={indexForm.fields.includes(f.fieldName)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setIndexForm({ ...indexForm, fields: [...indexForm.fields, f.fieldName] });
                          } else {
                            setIndexForm({ ...indexForm, fields: indexForm.fields.filter(x => x !== f.fieldName) });
                          }
                        }}
                        className="rounded border-white/10 accent-indigo-500"
                      />
                      <span className="font-mono text-slate-200">{f.fieldName}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">Index Type</label>
                <select
                  value={indexForm.indexType}
                  onChange={(e) => setIndexForm({ ...indexForm, indexType: e.target.value })}
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                >
                  <option value="NORMAL" className="bg-slate-900">NORMAL INDEX</option>
                  <option value="UNIQUE" className="bg-slate-900">UNIQUE INDEX</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6 border-t border-white/5 pt-4">
              <button
                onClick={() => setShowIndexModal(false)}
                className="px-4 py-2 border border-white/5 hover:border-white/10 rounded-xl text-xs text-slate-400 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateIndex}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs text-white transition font-semibold"
              >
                Save Index
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Relationship Creator Modal */}
      {showRelationModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-panel w-full max-w-sm p-6 rounded-2xl shadow-2xl relative">
            <h3 className="text-sm font-bold text-slate-200 mb-4 uppercase tracking-wider">Link Metadata Collections</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">Target Collection Link</label>
                <select
                  value={relationForm.targetCollectionId}
                  onChange={(e) => setRelationForm({ ...relationForm, targetCollectionId: e.target.value })}
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                >
                  <option value="" className="bg-slate-900">-- Select Target --</option>
                  {allCollections.filter(c => c.id !== selectedCollectionId).map((c) => (
                    <option key={c.id} value={c.id} className="bg-slate-900">{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">Relationship Mapping</label>
                <select
                  value={relationForm.relationType}
                  onChange={(e) => setRelationForm({ ...relationForm, relationType: e.target.value })}
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                >
                  {["ONE_TO_ONE", "ONE_TO_MANY", "MANY_TO_ONE", "MANY_TO_MANY"].map((t) => (
                    <option key={t} value={t} className="bg-slate-900">{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">Relationship Identifier Name</label>
                <input
                  type="text"
                  value={relationForm.relationName}
                  onChange={(e) => setRelationForm({ ...relationForm, relationName: e.target.value.toLowerCase() })}
                  placeholder="e.g. buyer_customer"
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs font-mono"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6 border-t border-white/5 pt-4">
              <button
                onClick={() => setShowRelationModal(false)}
                className="px-4 py-2 border border-white/5 hover:border-white/10 rounded-xl text-xs text-slate-400 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateRelationship}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs text-white transition font-semibold"
              >
                Create Link
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. Validation Criteria Modal */}
      {showValidationModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-panel w-full max-w-sm p-6 rounded-2xl shadow-2xl relative">
            <h3 className="text-sm font-bold text-slate-200 mb-4 uppercase tracking-wider">Set Field Validation Criteria</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">Validation Type</label>
                <select
                  value={validationForm.validationType}
                  onChange={(e) => setValidationForm({ ...validationForm, validationType: e.target.value })}
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                >
                  {["REQUIRED", "MIN", "MAX", "REGEX", "EMAIL", "UNIQUE"].map((t) => (
                    <option key={t} value={t} className="bg-slate-900">{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">Validation Limit Value (JSON)</label>
                <input
                  type="text"
                  value={validationForm.validationValue}
                  onChange={(e) => setValidationForm({ ...validationForm, validationValue: e.target.value })}
                  placeholder="e.g. 5 or true or [a-z]"
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">Custom Error Message</label>
                <input
                  type="text"
                  value={validationForm.message}
                  onChange={(e) => setValidationForm({ ...validationForm, message: e.target.value })}
                  placeholder="Error message returned to users"
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6 border-t border-white/5 pt-4">
              <button
                onClick={() => setShowValidationModal(false)}
                className="px-4 py-2 border border-white/5 hover:border-white/10 rounded-xl text-xs text-slate-400 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateValidation}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs text-white transition font-semibold"
              >
                Apply Criteria
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 8. Role Creator Modal */}
      {showRoleModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-panel w-full max-w-sm p-6 rounded-2xl shadow-2xl relative">
            <h3 className="text-sm font-bold text-slate-200 mb-4 uppercase tracking-wider">Create Access Role</h3>
            <div className="space-y-4 text-left">
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">Role Name</label>
                <input
                  type="text"
                  value={roleForm.name}
                  onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })}
                  placeholder="e.g. Content Manager"
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">Description</label>
                <textarea
                  value={roleForm.description}
                  onChange={(e) => setRoleForm({ ...roleForm, description: e.target.value })}
                  placeholder="Describe the capabilities of this role..."
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs h-20"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6 border-t border-white/5 pt-4">
              <button
                onClick={() => setShowRoleModal(false)}
                className="px-4 py-2 border border-white/5 hover:border-white/10 rounded-xl text-xs text-slate-400 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateRole}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs text-white transition font-semibold"
              >
                Create Role
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7. Edit Collection Details Modal */}
      {showEditCollectionModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-panel w-full max-w-sm p-6 rounded-2xl shadow-2xl relative">
            <h3 className="text-sm font-bold text-slate-200 mb-4 uppercase tracking-wider">Edit Collection Details</h3>
            <div className="space-y-4 text-left">
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">Collection Name</label>
                <input
                  type="text"
                  value={editCollectionForm.name}
                  onChange={(e) => setEditCollectionForm({ ...editCollectionForm, name: e.target.value })}
                  placeholder="e.g. Products"
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">Slug URL</label>
                <input
                  type="text"
                  value={editCollectionForm.slug}
                  onChange={(e) => setEditCollectionForm({ ...editCollectionForm, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, "") })}
                  placeholder="e.g. products"
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">Description</label>
                <textarea
                  value={editCollectionForm.description}
                  onChange={(e) => setEditCollectionForm({ ...editCollectionForm, description: e.target.value })}
                  placeholder="Model description..."
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs h-16"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">Icon Identifier</label>
                <input
                  type="text"
                  value={editCollectionForm.icon}
                  onChange={(e) => setEditCollectionForm({ ...editCollectionForm, icon: e.target.value })}
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs font-mono"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6 border-t border-white/5 pt-4">
              <button
                onClick={() => setShowEditCollectionModal(false)}
                className="px-4 py-2 border border-white/5 hover:border-white/10 rounded-xl text-xs text-slate-400 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateCollection}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs text-white transition font-semibold"
              >
                Save Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. Dynamic Content Record Modal */}
      {showContentModal && (() => {
        const activeCol = allCollections.find(c => c.id === selectedContentColId);
        if (!activeCol) return null;

        // Build a map from relationName → target collection slug for FK fields
        const relMap: Record<string, { slug: string; targetCol: any }> = {};
        (activeCol.sourceRelationships || []).forEach((rel: any) => {
          if (['MANY_TO_ONE', 'ONE_TO_ONE'].includes(rel.relationType)) {
            const targetCol = allCollections.find((c) => c.id === rel.targetCollectionId);
            if (targetCol) relMap[rel.relationName] = { slug: targetCol.slug, targetCol };
          }
        });

        // Helper: pick the best display label from a record
        const getRecordLabel = (record: any): string => {
          const labelField = ['name', 'title', 'label', 'email', 'slug', 'firstName'].find((k) => record[k]);
          if (labelField) return `${record[labelField]} (${record.id.substring(0, 8)}…)`;
          return record.id;
        };

        return (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="glass-panel w-full max-w-md p-6 rounded-2xl shadow-2xl relative">
              <h3 className="text-sm font-bold text-slate-200 mb-4 uppercase tracking-wider">
                {editingContentRecord ? `Edit ${activeCol.name} Record` : `Add ${activeCol.name} Record`}
              </h3>
              <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
                {activeCol.fields?.map((f: any) => {
                  const label = f.displayName || f.fieldName;
                  const name = f.fieldName;

                  // ── BOOLEAN ────────────────────────────────────────────────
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

                  // ── TEXTAREA / RICH_TEXT ────────────────────────────────────
                  if (f.fieldType === "TEXTAREA" || f.fieldType === "RICH_TEXT") {
                    return (
                      <div key={f.id}>
                        <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">{label}</label>
                        <textarea
                          value={contentFormState[name] || ""}
                          onChange={(e) => setContentFormState({ ...contentFormState, [name]: e.target.value })}
                          className="glass-input w-full px-3 py-2 rounded-xl text-xs h-20"
                        />
                      </div>
                    );
                  }

                  // ── NUMBER ─────────────────────────────────────────────────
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

                  // ── DATE ───────────────────────────────────────────────────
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

                  // ── DATETIME ───────────────────────────────────────────────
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

                  // ── RELATION — Foreign Key Dropdown ────────────────────────
                  if (f.fieldType === "RELATION") {
                    const relInfo = relMap[name];
                    const relRecords: any[] = relInfo ? (relatedRecordsCache[relInfo.slug] || []) : [];
                    const currentVal = contentFormState[name] || "";
                    return (
                      <div key={f.id}>
                        <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">
                          {label}
                          {relInfo && (
                            <span className="ml-1 text-indigo-400 normal-case font-normal">
                              → {relInfo.targetCol.name}
                            </span>
                          )}
                        </label>
                        {relRecords.length > 0 ? (
                          <select
                            value={currentVal}
                            onChange={(e) => setContentFormState({ ...contentFormState, [name]: e.target.value })}
                            className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                          >
                            <option value="" className="bg-slate-900">— None / Clear —</option>
                            {relRecords.map((rec: any) => (
                              <option key={rec.id} value={rec.id} className="bg-slate-900">
                                {getRecordLabel(rec)}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <div className="space-y-1.5">
                            <input
                              type="text"
                              value={currentVal}
                              onChange={(e) => setContentFormState({ ...contentFormState, [name]: e.target.value })}
                              placeholder="Paste UUID…"
                              className="glass-input w-full px-3 py-2 rounded-xl text-xs font-mono"
                            />
                            <p className="text-[10px] text-slate-500">
                              {relInfo
                                ? `No records found in "${relInfo.targetCol.name}". Add records there first, or paste a UUID.`
                                : `No relationship configured for this field. Paste the target record UUID.`
                              }
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  }

                  // ── SELECT ─────────────────────────────────────────────────
                  const fieldOptions = getFieldOptions(f);
                  if (f.fieldType === "SELECT" && fieldOptions.length > 0) {
                    return (
                      <div key={f.id}>
                        <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">{label}</label>
                        <select
                          value={contentFormState[name] || ""}
                          onChange={(e) => setContentFormState({ ...contentFormState, [name]: e.target.value })}
                          className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                        >
                          <option value="" className="bg-slate-900">— Select —</option>
                          {fieldOptions.map((opt: string) => (
                            <option key={opt} value={opt} className="bg-slate-900">{opt}</option>
                          ))}
                        </select>
                      </div>
                    );
                  }

                  if (f.fieldType === "MULTI_SELECT" && fieldOptions.length > 0) {
                    const selectedValues = Array.isArray(contentFormState[name]) ? contentFormState[name] : [];
                    return (
                      <div key={f.id}>
                        <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">{label}</label>
                        <select
                          multiple
                          value={selectedValues}
                          onChange={(e) => setContentFormState({
                            ...contentFormState,
                            [name]: Array.from(e.target.selectedOptions, (option) => option.value),
                          })}
                          className="glass-input w-full min-h-24 px-3 py-2 rounded-xl text-xs"
                        >
                          {fieldOptions.map((opt: string) => (
                            <option key={opt} value={opt} className="bg-slate-900 py-1">{opt}</option>
                          ))}
                        </select>
                        <p className="mt-1 text-[9px] text-slate-500">Hold Ctrl/Cmd to select multiple values.</p>
                      </div>
                    );
                  }

                  // ── Default text input ─────────────────────────────────────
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
              </div>
              <div className="flex justify-end gap-3 mt-6 border-t border-white/5 pt-4">
                <button
                  onClick={() => setShowContentModal(false)}
                  className="px-4 py-2 border border-white/5 hover:border-white/10 rounded-xl text-xs text-slate-400 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveContentRecord}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs text-white transition font-semibold"
                >
                  Save Record
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </>
  );
}
