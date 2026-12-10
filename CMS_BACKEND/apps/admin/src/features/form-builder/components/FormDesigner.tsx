import type { useFormBuilderController } from "../useFormBuilderController";
import { ArrowDown, ArrowUp, ClipboardList, Info, Settings2, Trash2 } from "lucide-react";
import { FieldType, slugify } from "../formBuilderTypes";

type Controller = ReturnType<typeof useFormBuilderController>;

export function FormDesigner({ controller }: { controller: Controller }) {
  const {
    activeTab,
    activeFieldId,
    setActiveFieldId,
    newFieldName,
    setNewFieldName,
    localName,
    setLocalName,
    localTitle,
    setLocalTitle,
    localSlug,
    setLocalSlug,
    localLayout,
    setLocalLayout,
    localFields,
    activeField,
    addField,
    deleteField,
    updateActiveField,
    moveField,
  } = controller;

  return (
    <>
            {/* TAB CONTENT: DESIGNER */}
            {activeTab === "designer" && (
              <div className="space-y-6">
                {/* General Form settings grid */}
                <div className="bg-slate-900/20 border border-white/5 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="md:col-span-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                      Name
                    </label>
                    <input
                      type="text"
                      value={localName}
                      onChange={(e) => setLocalName(e.target.value)}
                      className="w-full bg-slate-950 border border-white/5 rounded-xl px-3.5 py-2 text-slate-200 text-xs focus:border-indigo-500/30 focus:outline-none"
                    />
                  </div>
                  <div className="md:col-span-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                      Title
                    </label>
                    <input
                      type="text"
                      value={localTitle}
                      onChange={(e) => setLocalTitle(e.target.value)}
                      className="w-full bg-slate-950 border border-white/5 rounded-xl px-3.5 py-2 text-slate-200 text-xs focus:border-indigo-500/30 focus:outline-none"
                    />
                  </div>
                  <div className="md:col-span-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                      Slug
                    </label>
                    <input
                      type="text"
                      value={localSlug}
                      onChange={(e) => setLocalSlug(e.target.value.toLowerCase())}
                      className="w-full bg-slate-950 border border-white/5 rounded-xl px-3.5 py-2 text-slate-200 text-xs focus:border-indigo-500/30 focus:outline-none font-mono"
                    />
                  </div>
                  <div className="md:col-span-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                      Columns layout
                    </label>
                    <select
                      value={localLayout.columns}
                      onChange={(e) =>
                        setLocalLayout((l) => ({ ...l, columns: parseInt(e.target.value) }))
                      }
                      className="w-full bg-slate-950 border border-white/5 rounded-xl px-3.5 py-2 text-slate-200 text-xs focus:border-indigo-500/30 focus:outline-none"
                    >
                      <option value={1}>Single column (1)</option>
                      <option value={2}>Double columns (2)</option>
                    </select>
                  </div>
                </div>

                {/* Main Canvas: Fields listing on left, Active field config on right */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Left Column: Form Fields List */}
                  <div className="lg:col-span-7 bg-slate-950/20 border border-white/5 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center justify-between border-b border-white/5 pb-3">
                      <h4 className="text-xs font-semibold text-slate-300">Fields Hierarchy</h4>
                      {/* Add field selector with custom name input */}
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="Field name (e.g. age)"
                          value={newFieldName}
                          onChange={(e) => setNewFieldName(slugify(e.target.value))}
                          className="bg-slate-900 border border-white/10 rounded-xl px-3 py-1.5 text-slate-200 text-xs focus:border-indigo-500/30 focus:outline-none"
                        />
                        <select
                          onChange={(e) => {
                            if (e.target.value) {
                              if (!newFieldName.trim()) {
                                alert("Please enter a field name first!");
                                e.target.value = "";
                                return;
                              }
                              addField(e.target.value as FieldType, newFieldName.trim());
                              setNewFieldName("");
                              e.target.value = "";
                            }
                          }}
                          className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl px-3 py-1.5 text-xs focus:outline-none cursor-pointer"
                        >
                        <option value="">+ Add field...</option>
                        <option value="TEXT">TEXT (Short Text)</option>
                        <option value="TEXTAREA">TEXTAREA (Long Text)</option>
                        <option value="NUMBER">NUMBER</option>
                        <option value="EMAIL">EMAIL</option>
                        <option value="PASSWORD">PASSWORD</option>
                        <option value="PHONE">PHONE</option>
                        <option value="DATE">DATE</option>
                        <option value="DATETIME">DATETIME</option>
                        <option value="TIME">TIME</option>
                        <option value="SELECT">SELECT Dropdown</option>
                        <option value="MULTI_SELECT">MULTI_SELECT Choice</option>
                        <option value="RADIO">RADIO Options</option>
                        <option value="CHECKBOX">CHECKBOX Switch</option>
                        <option value="CHECKBOX_GROUP">CHECKBOX_GROUP List</option>
                        <option value="FILE">FILE Upload</option>
                        <option value="IMAGE">IMAGE Upload</option>
                        <option value="URL">URL</option>
                        <option value="COLOR">COLOR Picker</option>
                        <option value="RANGE">RANGE Slider</option>
                        <option value="HIDDEN">HIDDEN Field</option>
                      </select>
                    </div>
                  </div>

                    {localFields.length === 0 ? (
                      <div className="text-center py-10 border border-dashed border-white/5 rounded-xl bg-slate-950/30">
                        <ClipboardList className="w-8 h-8 text-slate-600 mx-auto mb-3" />
                        <p className="text-xs text-slate-400 font-medium">No fields designed yet.</p>
                        <p className="text-[10px] text-slate-500 mt-1">Select a field type from the dropdown above to add.</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {localFields.map((field, idx) => {
                          const isActive = field.id === activeFieldId;
                          return (
                            <div
                              key={field.id}
                              className={`flex items-center justify-between p-3 rounded-xl border transition ${
                                isActive
                                  ? "bg-indigo-500/10 border-indigo-500/40"
                                  : "bg-slate-950/30 border-white/5 hover:border-white/10"
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => setActiveFieldId(field.id)}
                                className="flex-1 text-left min-w-0 cursor-pointer flex items-center gap-3"
                              >
                                <span className="w-6 h-6 rounded bg-slate-900 border border-white/5 flex items-center justify-center font-mono text-[9px] text-indigo-400 shrink-0">
                                  {idx + 1}
                                </span>
                                <div className="min-w-0">
                                  <span className="block text-xs font-semibold text-slate-200 truncate">
                                    {field.label || "Untitled field"}
                                  </span>
                                  <span className="flex items-center gap-1.5 mt-0.5">
                                    <span className="font-mono text-[9px] text-slate-500 truncate">
                                      {field.name}
                                    </span>
                                    <span className="text-[9px] bg-slate-900 border border-white/5 px-1.5 py-0.5 rounded text-indigo-400 font-mono">
                                      {field.type}
                                    </span>
                                    {field.required && (
                                      <span className="text-[9px] bg-amber-500/10 text-amber-400 px-1 py-0.5 rounded">
                                        required
                                      </span>
                                    )}
                                  </span>
                                </div>
                              </button>

                              {/* Ordering & delete controls */}
                              <div className="flex items-center gap-1 ml-4 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => moveField(idx, "up")}
                                  disabled={idx === 0}
                                  className="p-1 rounded text-slate-500 hover:text-slate-300 disabled:opacity-30 cursor-pointer"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => moveField(idx, "down")}
                                  disabled={idx === localFields.length - 1}
                                  className="p-1 rounded text-slate-500 hover:text-slate-300 disabled:opacity-30 cursor-pointer"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteField(field.id)}
                                  className="p-1.5 rounded text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer ml-1"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Right Column: Properties Panel for Active Field */}
                  <div className="lg:col-span-5 space-y-6">
                    {activeField ? (
                      <div className="bg-slate-950/20 border border-white/5 rounded-2xl p-5 space-y-5">
                        <div className="flex items-center gap-2 border-b border-white/5 pb-2.5">
                          <Settings2 className="w-4 h-4 text-indigo-400" />
                          <h4 className="text-xs font-semibold text-slate-200">Field Configuration</h4>
                        </div>

                        {/* General configurations */}
                        <div className="space-y-4">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                              Field ID
                            </label>
                            <input
                              type="text"
                              value={activeField.id}
                              onChange={(e) =>
                                updateActiveField((f) => ({ ...f, id: e.target.value }))
                              }
                              className="w-full bg-slate-900 border border-white/5 rounded-xl px-3 py-2 text-slate-200 text-xs font-mono focus:border-indigo-500/20 focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                              System Name (unique key)
                            </label>
                            <input
                              type="text"
                              value={activeField.name}
                              onChange={(e) =>
                                updateActiveField((f) => ({ ...f, name: e.target.value }))
                              }
                              className="w-full bg-slate-900 border border-white/5 rounded-xl px-3 py-2 text-slate-200 text-xs font-mono focus:border-indigo-500/20 focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                              Label Display text
                            </label>
                            <input
                              type="text"
                              value={activeField.label}
                              onChange={(e) =>
                                updateActiveField((f) => ({ ...f, label: e.target.value }))
                              }
                              className="w-full bg-slate-900 border border-white/5 rounded-xl px-3 py-2 text-slate-200 text-xs focus:border-indigo-500/20 focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                              Placeholder Text
                            </label>
                            <input
                              type="text"
                              value={activeField.placeholder || ""}
                              onChange={(e) =>
                                updateActiveField((f) => ({ ...f, placeholder: e.target.value }))
                              }
                              className="w-full bg-slate-900 border border-white/5 rounded-xl px-3 py-2 text-slate-200 text-xs focus:border-indigo-500/20 focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                              Help / Info Text
                            </label>
                            <input
                              type="text"
                              value={activeField.helpText || ""}
                              onChange={(e) =>
                                updateActiveField((f) => ({ ...f, helpText: e.target.value }))
                              }
                              className="w-full bg-slate-900 border border-white/5 rounded-xl px-3 py-2 text-slate-200 text-xs focus:border-indigo-500/20 focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                              Default Value
                            </label>
                            <input
                              type="text"
                              value={activeField.defaultValue || ""}
                              onChange={(e) =>
                                updateActiveField((f) => ({ ...f, defaultValue: e.target.value }))
                              }
                              className="w-full bg-slate-900 border border-white/5 rounded-xl px-3 py-2 text-slate-200 text-xs focus:border-indigo-500/20 focus:outline-none"
                            />
                          </div>

                          {/* Checkboxes Settings */}
                          <div className="space-y-2.5 bg-slate-950/40 p-3.5 border border-white/5 rounded-xl">
                            <div className="flex items-center gap-2.5">
                              <input
                                id="chk-req"
                                type="checkbox"
                                checked={Boolean(activeField.required)}
                                onChange={(e) =>
                                  updateActiveField((f) => ({
                                    ...f,
                                    required: e.target.checked,
                                    validation: { ...f.validation, required: e.target.checked },
                                  }))
                                }
                                className="w-4 h-4 text-indigo-600 bg-slate-900 border-white/10 rounded cursor-pointer focus:ring-0 focus:outline-none"
                              />
                              <label htmlFor="chk-req" className="text-xs text-slate-300 cursor-pointer selection:bg-transparent">
                                Is Required field?
                              </label>
                            </div>

                            <div className="flex items-center gap-2.5">
                              <input
                                id="chk-read"
                                type="checkbox"
                                checked={Boolean(activeField.settings?.readonly)}
                                onChange={(e) =>
                                  updateActiveField((f) => ({
                                    ...f,
                                    settings: { ...f.settings, readonly: e.target.checked },
                                  }))
                                }
                                className="w-4 h-4 text-indigo-600 bg-slate-900 border-white/10 rounded cursor-pointer focus:ring-0 focus:outline-none"
                              />
                              <label htmlFor="chk-read" className="text-xs text-slate-300 cursor-pointer selection:bg-transparent">
                                Is Read-only?
                              </label>
                            </div>

                            <div className="flex items-center gap-2.5">
                              <input
                                id="chk-hide"
                                type="checkbox"
                                checked={Boolean(activeField.settings?.hidden)}
                                onChange={(e) =>
                                  updateActiveField((f) => ({
                                    ...f,
                                    settings: { ...f.settings, hidden: e.target.checked },
                                  }))
                                }
                                className="w-4 h-4 text-indigo-600 bg-slate-900 border-white/10 rounded cursor-pointer focus:ring-0 focus:outline-none"
                              />
                              <label htmlFor="chk-hide" className="text-xs text-slate-300 cursor-pointer selection:bg-transparent">
                                Is Hidden in form?
                              </label>
                            </div>
                          </div>

                          {/* Options editor if applicable */}
                          {["SELECT", "MULTI_SELECT", "RADIO", "CHECKBOX_GROUP"].includes(activeField.type) && (
                            <div className="space-y-3 bg-slate-950/40 p-4 border border-white/5 rounded-xl">
                              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                                <span className="text-[10px] font-bold text-slate-500 uppercase">Select Options</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateActiveField((f) => ({
                                      ...f,
                                      options: [
                                        ...(f.options || []),
                                        {
                                          id: `opt_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
                                          label: `Option ${(f.options || []).length + 1}`,
                                          value: `opt_${(f.options || []).length + 1}`,
                                        },
                                      ],
                                    }))
                                  }
                                  className="text-[10px] font-semibold text-indigo-400 hover:text-indigo-300 transition"
                                >
                                  + Add Choice
                                </button>
                              </div>

                              <div className="space-y-2">
                                {(activeField.options || []).map((opt, oIdx) => (
                                  <div key={opt.id} className="flex items-center gap-2">
                                    <input
                                      type="text"
                                      placeholder="Label"
                                      value={opt.label}
                                      onChange={(e) => {
                                        const labelVal = e.target.value;
                                        updateActiveField((f) => {
                                          const opts = [...(f.options || [])];
                                          opts[oIdx] = { ...opts[oIdx], label: labelVal };
                                          return { ...f, options: opts };
                                        });
                                      }}
                                      className="flex-1 bg-slate-900 border border-white/5 rounded-lg px-2.5 py-1 text-slate-200 text-xs focus:outline-none"
                                    />
                                    <input
                                      type="text"
                                      placeholder="Value"
                                      value={opt.value}
                                      onChange={(e) => {
                                        const valVal = e.target.value;
                                        updateActiveField((f) => {
                                          const opts = [...(f.options || [])];
                                          opts[oIdx] = { ...opts[oIdx], value: valVal };
                                          return { ...f, options: opts };
                                        });
                                      }}
                                      className="flex-1 bg-slate-900 border border-white/5 rounded-lg px-2.5 py-1 text-slate-200 text-xs font-mono focus:outline-none"
                                    />
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateActiveField((f) => ({
                                          ...f,
                                          options: (f.options || []).filter((o) => o.id !== opt.id),
                                        }))
                                      }
                                      className="p-1 rounded text-slate-500 hover:text-red-400 transition"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Validation constraints */}
                          <div className="space-y-3 bg-slate-950/40 p-4 border border-white/5 rounded-xl">
                            <span className="block text-[10px] font-bold text-slate-500 uppercase border-b border-white/5 pb-2">
                              Validation Rules
                            </span>
                            <div className="grid grid-cols-2 gap-3">
                              {activeField.type === "TEXT" || activeField.type === "TEXTAREA" ? (
                                <>
                                  <div>
                                    <label className="block text-[9px] text-slate-500 font-bold uppercase mb-1">
                                      Min Length
                                    </label>
                                    <input
                                      type="number"
                                      value={activeField.validation?.minLength || ""}
                                      onChange={(e) => {
                                        const val = e.target.value ? parseInt(e.target.value) : undefined;
                                        updateActiveField((f) => ({
                                          ...f,
                                          validation: { ...f.validation, minLength: val },
                                        }));
                                      }}
                                      className="w-full bg-slate-900 border border-white/5 rounded-lg px-2.5 py-1 text-slate-200 text-xs focus:outline-none"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[9px] text-slate-500 font-bold uppercase mb-1">
                                      Max Length
                                    </label>
                                    <input
                                      type="number"
                                      value={activeField.validation?.maxLength || ""}
                                      onChange={(e) => {
                                        const val = e.target.value ? parseInt(e.target.value) : undefined;
                                        updateActiveField((f) => ({
                                          ...f,
                                          validation: { ...f.validation, maxLength: val },
                                        }));
                                      }}
                                      className="w-full bg-slate-900 border border-white/5 rounded-lg px-2.5 py-1 text-slate-200 text-xs focus:outline-none"
                                    />
                                  </div>
                                  <div className="col-span-2">
                                    <label className="block text-[9px] text-slate-500 font-bold uppercase mb-1">
                                      Regex Pattern
                                    </label>
                                    <input
                                      type="text"
                                      value={activeField.validation?.regex || ""}
                                      placeholder="e.g. ^[A-Z]+$"
                                      onChange={(e) => {
                                        const val = e.target.value || undefined;
                                        updateActiveField((f) => ({
                                          ...f,
                                          validation: { ...f.validation, regex: val },
                                        }));
                                      }}
                                      className="w-full bg-slate-900 border border-white/5 rounded-lg px-2.5 py-1 text-slate-200 text-xs font-mono focus:outline-none"
                                    />
                                  </div>
                                </>
                              ) : activeField.type === "NUMBER" ? (
                                <>
                                  <div>
                                    <label className="block text-[9px] text-slate-500 font-bold uppercase mb-1">
                                      Min Value
                                    </label>
                                    <input
                                      type="number"
                                      value={activeField.validation?.min || ""}
                                      onChange={(e) => {
                                        const val = e.target.value ? parseFloat(e.target.value) : undefined;
                                        updateActiveField((f) => ({
                                          ...f,
                                          validation: { ...f.validation, min: val },
                                        }));
                                      }}
                                      className="w-full bg-slate-900 border border-white/5 rounded-lg px-2.5 py-1 text-slate-200 text-xs focus:outline-none"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[9px] text-slate-500 font-bold uppercase mb-1">
                                      Max Value
                                    </label>
                                    <input
                                      type="number"
                                      value={activeField.validation?.max || ""}
                                      onChange={(e) => {
                                        const val = e.target.value ? parseFloat(e.target.value) : undefined;
                                        updateActiveField((f) => ({
                                          ...f,
                                          validation: { ...f.validation, max: val },
                                        }));
                                      }}
                                      className="w-full bg-slate-900 border border-white/5 rounded-lg px-2.5 py-1 text-slate-200 text-xs focus:outline-none"
                                    />
                                  </div>
                                </>
                              ) : (
                                <p className="text-[10px] text-slate-500 col-span-2 italic">
                                  No additional validations configurable for this type.
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-slate-950/20 border border-white/5 rounded-2xl p-5 text-center py-10">
                        <Info className="w-5 h-5 text-slate-600 mx-auto mb-2" />
                        <p className="text-xs text-slate-400 italic">Select a field on the canvas to configure properties.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

    </>
  );
}
