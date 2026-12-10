import type { useFormBuilderController } from "../useFormBuilderController";
import { ClipboardList, Plus } from "lucide-react";

type Controller = ReturnType<typeof useFormBuilderController>;

export function FormPreview({ controller }: { controller: Controller }) {
  const {
    activeTab,
    localTitle,
    localDescription,
    localLayout,
    localFields,
  } = controller;

  return (
    <>
            {/* TAB CONTENT: FORM PREVIEW */}
            {activeTab === "preview" && (
              <div className="bg-slate-950/20 border border-white/5 rounded-2xl p-6 backdrop-blur-md">
                <div className="border-b border-white/5 pb-4 mb-6">
                  <h2 className="text-xl font-bold text-slate-100">{localTitle || "Form Preview"}</h2>
                  {localDescription && <p className="text-slate-400 text-xs mt-1">{localDescription}</p>}
                </div>

                {localFields.length === 0 ? (
                  <div className="text-center py-12 text-slate-500">
                    <ClipboardList className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm">This form has no fields yet. Head over to the Visual Designer tab to add fields.</p>
                  </div>
                ) : (
                  <form onSubmit={(e) => e.preventDefault()} className="space-y-5">
                    <div
                      className={`grid gap-6 ${
                        localLayout.columns === 2 ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"
                      }`}
                    >
                      {localFields.map((field) => {
                        if (field.settings?.hidden) return null;
                        const labelEl = (
                          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wide mb-1.5">
                            {field.label}
                            {field.required && <span className="text-red-400 ml-0.5">*</span>}
                          </label>
                        );

                        let inputEl = null;
                        const disabled = field.settings?.disabled;
                        const readonly = field.settings?.readonly;

                        switch (field.type) {
                          case "TEXT":
                          case "EMAIL":
                          case "PASSWORD":
                          case "PHONE":
                          case "URL":
                          case "COLOR":
                            inputEl = (
                              <input
                                type={
                                  field.type === "PASSWORD"
                                    ? "password"
                                    : field.type === "EMAIL"
                                    ? "email"
                                    : field.type === "COLOR"
                                    ? "color"
                                    : "text"
                                }
                                disabled={disabled}
                                readOnly={readonly}
                                defaultValue={field.defaultValue}
                                placeholder={field.placeholder}
                                className="w-full bg-slate-900/60 border border-white/10 rounded-xl px-4 py-2.5 text-slate-200 text-sm focus:border-indigo-500/50 transition focus:outline-none"
                              />
                            );
                            break;

                          case "TEXTAREA":
                            inputEl = (
                              <textarea
                                disabled={disabled}
                                readOnly={readonly}
                                defaultValue={field.defaultValue}
                                placeholder={field.placeholder}
                                rows={3}
                                className="w-full bg-slate-900/60 border border-white/10 rounded-xl px-4 py-2.5 text-slate-200 text-sm focus:border-indigo-500/50 transition focus:outline-none"
                              />
                            );
                            break;

                          case "NUMBER":
                            inputEl = (
                              <input
                                type="number"
                                disabled={disabled}
                                readOnly={readonly}
                                defaultValue={field.defaultValue}
                                placeholder={field.placeholder}
                                min={field.validation?.min}
                                max={field.validation?.max}
                                className="w-full bg-slate-900/60 border border-white/10 rounded-xl px-4 py-2.5 text-slate-200 text-sm focus:border-indigo-500/50 transition focus:outline-none"
                              />
                            );
                            break;

                          case "DATE":
                          case "DATETIME":
                          case "TIME":
                            inputEl = (
                              <input
                                type={
                                  field.type === "DATETIME"
                                    ? "datetime-local"
                                    : field.type === "TIME"
                                    ? "time"
                                    : "date"
                                }
                                disabled={disabled}
                                readOnly={readonly}
                                defaultValue={field.defaultValue}
                                className="w-full bg-slate-900/60 border border-white/10 rounded-xl px-4 py-2.5 text-slate-200 text-sm focus:border-indigo-500/50 transition focus:outline-none"
                              />
                            );
                            break;

                          case "SELECT":
                            inputEl = (
                              <select
                                disabled={disabled}
                                className="w-full bg-slate-900/60 border border-white/10 rounded-xl px-4 py-2.5 text-slate-200 text-sm focus:border-indigo-500/50 transition focus:outline-none"
                              >
                                <option value="">{field.placeholder || "Select an option"}</option>
                                {(field.options || []).map((o) => (
                                  <option key={o.id} value={o.value}>
                                    {o.label}
                                  </option>
                                ))}
                              </select>
                            );
                            break;

                          case "MULTI_SELECT":
                            inputEl = (
                              <select
                                multiple
                                disabled={disabled}
                                className="w-full bg-slate-900/60 border border-white/10 rounded-xl px-4 py-2 text-slate-200 text-sm focus:border-indigo-500/50 transition focus:outline-none min-h-[80px]"
                              >
                                {(field.options || []).map((o) => (
                                  <option key={o.id} value={o.value}>
                                    {o.label}
                                  </option>
                                ))}
                              </select>
                            );
                            break;

                          case "RADIO":
                            inputEl = (
                              <div className="flex flex-col gap-2 mt-2">
                                {(field.options || []).map((o) => (
                                  <label key={o.id} className="flex items-center gap-2 text-slate-300 text-sm cursor-pointer">
                                    <input
                                      type="radio"
                                      name={field.name}
                                      value={o.value}
                                      disabled={disabled}
                                      className="w-4 h-4 text-indigo-600 bg-slate-900 border-white/10 cursor-pointer focus:ring-0 focus:outline-none"
                                    />
                                    <span>{o.label}</span>
                                  </label>
                                ))}
                              </div>
                            );
                            break;

                          case "CHECKBOX_GROUP":
                            inputEl = (
                              <div className="flex flex-col gap-2 mt-2">
                                {(field.options || []).map((o) => (
                                  <label key={o.id} className="flex items-center gap-2 text-slate-300 text-sm cursor-pointer">
                                    <input
                                      type="checkbox"
                                      name={field.name}
                                      value={o.value}
                                      disabled={disabled}
                                      className="w-4 h-4 text-indigo-600 bg-slate-900 border-white/10 rounded cursor-pointer focus:ring-0 focus:outline-none"
                                    />
                                    <span>{o.label}</span>
                                  </label>
                                ))}
                              </div>
                            );
                            break;

                          case "CHECKBOX":
                            inputEl = (
                              <label className="flex items-center gap-2.5 text-slate-300 text-sm cursor-pointer mt-2">
                                <input
                                  type="checkbox"
                                  disabled={disabled}
                                  className="w-4 h-4 text-indigo-600 bg-slate-900 border-white/10 rounded cursor-pointer focus:ring-0 focus:outline-none"
                                />
                                <span>{field.placeholder || "Accept / Enable option"}</span>
                              </label>
                            );
                            break;

                          case "FILE":
                          case "IMAGE":
                            inputEl = (
                              <div className="border border-dashed border-white/15 hover:border-white/20 transition rounded-xl p-6 bg-slate-900/40 text-center cursor-pointer">
                                <Plus className="w-5 h-5 text-slate-500 mx-auto mb-2" />
                                <span className="text-xs text-slate-400">Click to choose a {field.type === "IMAGE" ? "image" : "file"}</span>
                              </div>
                            );
                            break;

                          case "RANGE":
                            inputEl = (
                              <input
                                type="range"
                                min={field.validation?.min || 0}
                                max={field.validation?.max || 100}
                                disabled={disabled}
                                className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 mt-2.5"
                              />
                            );
                            break;

                          case "HIDDEN":
                            inputEl = (
                              <div className="bg-slate-900 border border-white/5 rounded-xl px-4 py-2 text-slate-500 text-xs italic">
                                System hidden value: {field.name}
                              </div>
                            );
                            break;

                          default:
                            inputEl = null;
                        }

                        // Determine label layout
                        if (localLayout.labelPosition === "top") {
                          return (
                            <div key={field.id} className="space-y-1">
                              {labelEl}
                              {inputEl}
                              {field.helpText && <p className="text-[10px] text-slate-500 mt-1">{field.helpText}</p>}
                            </div>
                          );
                        } else {
                          // Left or right label alignment
                          return (
                            <div key={field.id} className="flex flex-col md:flex-row md:items-start gap-4">
                              <div className={`md:w-1/4 ${localLayout.labelPosition === "right" ? "md:order-2" : ""}`}>
                                {labelEl}
                              </div>
                              <div className="flex-1">
                                {inputEl}
                                {field.helpText && <p className="text-[10px] text-slate-500 mt-1">{field.helpText}</p>}
                              </div>
                            </div>
                          );
                        }
                      })}
                    </div>

                    <div className="border-t border-white/5 pt-4 flex items-center justify-end">
                      <button
                        type="button"
                        className="px-6 py-2.5 text-xs font-semibold text-white bg-indigo-600 rounded-xl cursor-default opacity-85 select-none"
                      >
                        Submit Form (Preview Mode)
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

    </>
  );
}
