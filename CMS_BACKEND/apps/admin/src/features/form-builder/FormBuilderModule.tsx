"use client";

import { useFormBuilderController } from "./useFormBuilderController";
import { FormDesigner } from "./components/FormDesigner";
import { FormPreview } from "./components/FormPreview";
import {
  AlertTriangle,
  Check,
  ClipboardList,
  Code,
  Copy,
  Eye,
  FileText,
  Layout,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { Pagination } from "../../components/ui/pagination";

export function FormBuilderModule() {
  const controller = useFormBuilderController();
  return <FormBuilderView controller={controller} />;
}

function FormBuilderView({ controller }: { controller: ReturnType<typeof useFormBuilderController> }) {
  const {
    loading,
    saving,
    forms,
    formsPage,
    setFormsPage,
    formsTotalPages,
    selectedFormId,
    setSelectedFormId,
    activeTab,
    setActiveTab,
    isCreatingForm,
    setIsCreatingForm,
    newFormMetadata,
    setNewFormMetadata,
    localStatus,
    setLocalStatus,
    copied,
    errorMessage,
    successMessage,
    selectedForm,
    compiledSchema,
    handleCreateForm,
    handleSaveForm,
    handleDeleteForm,
    copyToClipboard,
  } = controller;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px] border border-white/5 bg-slate-950/20 rounded-2xl p-12">
        <div className="text-center">
          <div className="w-12 h-12 border-t-2 border-indigo-500 border-solid rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-400 font-medium">Loading Form Builder configurations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
      {/* 1. Sidebar Panel: Forms selection */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-slate-950/40 border border-white/5 rounded-2xl p-5 backdrop-blur-md">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-200">Forms definitions</h3>
            <button
              type="button"
              onClick={() => setIsCreatingForm(true)}
              className="p-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/20 transition cursor-pointer"
              title="Create new form"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Form List */}
          {forms.length === 0 ? (
            <div className="text-center py-6 border border-dashed border-white/5 rounded-xl p-4 bg-slate-950/20">
              <ClipboardList className="w-6 h-6 text-slate-600 mx-auto mb-2" />
              <p className="text-xs text-slate-400">No form metadata configured.</p>
            </div>
          ) : (
            <div className="space-y-1.5 max-h-[400px] overflow-y-auto pr-1">
              {forms.map((form) => {
                const isSelected = form.id === selectedFormId;
                return (
                  <button
                    key={form.id}
                    onClick={() => setSelectedFormId(form.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl border text-xs transition cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? "bg-indigo-500/15 border-indigo-500/40 text-indigo-200 font-semibold"
                        : "bg-slate-950/10 border-white/5 text-slate-400 hover:bg-white/5 hover:text-slate-200"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-slate-200">{form.name}</span>
                      <span className="block font-mono text-[10px] text-slate-500 truncate mt-0.5">
                        /{form.slug}
                      </span>
                    </div>
                    <span className="text-[9px] font-mono shrink-0 bg-slate-900 border border-white/5 text-slate-400 rounded-md px-1.5 py-0.5 ml-2">
                      v{form.version}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
          <Pagination
            currentPage={formsPage}
            totalPages={formsTotalPages}
            onPageChange={setFormsPage}
            className="mt-4"
          />
        </div>

        {/* Global Save/Delete Control Panel */}
        {selectedForm && (
          <div className="bg-slate-950/40 border border-white/5 rounded-2xl p-5 backdrop-blur-md space-y-3">
            <button
              onClick={handleSaveForm}
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition shadow-lg shadow-indigo-600/15 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "Saving changes..." : "Save schema"}</span>
            </button>
            <button
              onClick={handleDeleteForm}
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 font-medium text-sm transition cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete form metadata</span>
            </button>
          </div>
        )}
      </div>

      {/* 2. Visual Schema Builder Canvas & Properties Panels */}
      <div className="lg:col-span-3 space-y-6">
        {/* Messages */}
        {errorMessage && (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm">
            <AlertTriangle className="w-5 h-5 shrink-0 text-red-400" />
            <span>{errorMessage}</span>
          </div>
        )}
        {successMessage && (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm">
            <Check className="w-5 h-5 shrink-0 text-emerald-400" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Form Creator Modal Overlay */}
        {isCreatingForm && (
          <div className="bg-slate-950/80 border border-white/5 rounded-2xl p-6 backdrop-blur-md shadow-2xl">
            <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-3">
              <h3 className="text-base font-semibold text-slate-100 flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-400" />
                <span>Initialize new form configuration</span>
              </h3>
              <button
                onClick={() => setIsCreatingForm(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-white/5 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateForm} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    Form Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. User Signup"
                    value={newFormMetadata.name}
                    onChange={(e) => setNewFormMetadata((p) => ({ ...p, name: e.target.value }))}
                    className="w-full bg-slate-900 border border-white/5 rounded-xl px-4 py-2.5 text-slate-200 text-sm focus:border-indigo-500/50 transition focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    URL Unique Slug *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. user_signup"
                    value={newFormMetadata.slug}
                    onChange={(e) =>
                      setNewFormMetadata((p) => ({ ...p, slug: e.target.value.toLowerCase() }))
                    }
                    className="w-full bg-slate-900 border border-white/5 rounded-xl px-4 py-2.5 text-slate-200 text-sm focus:border-indigo-500/50 transition focus:outline-none font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Form Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Create Account"
                  value={newFormMetadata.title}
                  onChange={(e) => setNewFormMetadata((p) => ({ ...p, title: e.target.value }))}
                  className="w-full bg-slate-900 border border-white/5 rounded-xl px-4 py-2.5 text-slate-200 text-sm focus:border-indigo-500/50 transition focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Description
                </label>
                <textarea
                  placeholder="e.g. Register form details..."
                  value={newFormMetadata.description}
                  onChange={(e) => setNewFormMetadata((p) => ({ ...p, description: e.target.value }))}
                  className="w-full bg-slate-900 border border-white/5 rounded-xl px-4 py-2.5 text-slate-200 text-sm focus:border-indigo-500/50 transition focus:outline-none"
                  rows={2}
                />
              </div>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreatingForm(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-50 text-white hover:text-slate-950 transition"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        )}

        {selectedForm ? (
          <div className="space-y-6">
            {/* Top Workspace Bar: Tabs selection */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between border-b border-white/5 pb-4 gap-4">
              <div className="flex items-center gap-1 bg-slate-900/60 p-1 rounded-xl border border-white/5 self-start">
                <button
                  onClick={() => setActiveTab("designer")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                    activeTab === "designer"
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <Layout className="w-3.5 h-3.5" />
                  <span>Visual Designer</span>
                </button>
                <button
                  onClick={() => setActiveTab("preview")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                    activeTab === "preview"
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Form Preview</span>
                </button>
                <button
                  onClick={() => setActiveTab("schema")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                    activeTab === "schema"
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <Code className="w-3.5 h-3.5" />
                  <span>JSON Schema</span>
                </button>
              </div>

              {/* Status flag dropdown */}
              <div className="flex items-center gap-3">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                  Status
                </label>
                <select
                  value={localStatus}
                  onChange={(e) =>
                    setLocalStatus(e.target.value as any)
                  }
                  className="bg-slate-900 border border-white/5 rounded-xl px-3 py-1.5 text-slate-200 text-xs focus:border-indigo-500/30 focus:outline-none"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                  <option value="PENDING">PENDING</option>
                  <option value="ARCHIVED">ARCHIVED</option>
                </select>
              </div>
            </div>

            <FormDesigner controller={controller} />
            <FormPreview controller={controller} />
            {/* TAB CONTENT: JSON SCHEMA */}
            {activeTab === "schema" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <span className="text-xs text-slate-400">Copy the JSON Schema metadata mapping to use in external frontend apps</span>
                  <button
                    onClick={copyToClipboard}
                    className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 font-semibold transition cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Schema</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="text-xs text-indigo-300 font-mono p-5 bg-slate-950/80 border border-white/5 rounded-2xl overflow-x-auto max-h-[500px]">
                  {JSON.stringify(compiledSchema, null, 2)}
                </pre>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-slate-950/20 border border-white/5 rounded-2xl p-12 text-center py-20">
            <ClipboardList className="w-12 h-12 text-slate-700 mx-auto mb-4" />
            <h4 className="text-lg font-bold text-slate-300">Core CMS Form Builder</h4>
            <p className="text-xs text-slate-500 mt-2 max-w-sm mx-auto">
              Select an existing form layout from the left sidebar panel or click the "+" button to initialize a new visual form definition.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
