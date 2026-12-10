import React from 'react';
import { Plus, Trash2, Edit2 } from 'lucide-react';

interface FieldEditorProps {
  fields: any[];
  onAddClick: () => void;
  onEditField: (field: any) => void;
  onDeleteField: (id: string) => void;
  onAddValidationClick: (id: string) => void;
  onDeleteValidation: (id: string) => void;
}

export default function FieldEditor({
  fields,
  onAddClick,
  onEditField,
  onDeleteField,
  onAddValidationClick,
  onDeleteValidation
}: FieldEditorProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-400">Metadata Fields</h4>
        <button
          onClick={onAddClick}
          className="p-1 px-2.5 bg-indigo-600/15 border border-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 rounded text-[10px] font-semibold flex items-center gap-1 cursor-pointer"
        >
          <Plus className="w-3 h-3" />
          <span>Add Field</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-[11px] border-collapse font-sans">
          <thead>
            <tr className="border-b border-white/5 text-slate-500 text-[10px] uppercase font-bold">
              <th className="pb-2">Field Name</th>
              <th className="pb-2">Display Label</th>
              <th className="pb-2">Data Type</th>
              <th className="pb-2">Rules</th>
              <th className="pb-2">Validations</th>
              <th className="pb-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-slate-300">
            {fields?.map((f: any) => (
              <tr key={f.id} className="hover:bg-white/[0.01]">
                <td className="py-2.5 font-mono text-slate-100">{f.fieldName}</td>
                <td className="py-2.5">{f.displayName}</td>
                <td className="py-2.5">
                  <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-white/5 font-mono text-[9px] text-indigo-300">
                    {f.fieldType}
                  </span>
                </td>
                <td className="py-2.5 font-mono text-[9px] text-slate-500">
                  {f.required && "REQUIRED "}
                  {f.unique && "UNIQUE "}
                  {f.indexed && "INDEXED"}
                </td>
                <td className="py-2.5">
                  <div className="flex flex-wrap gap-1">
                    {f.validations?.map((val: any) => (
                      <span key={val.id} className="inline-flex items-center gap-1 px-1 rounded bg-amber-950/40 border border-amber-500/10 text-amber-400 text-[8px]">
                        {val.validationType}: {JSON.stringify(val.validationValue)}
                        <button onClick={() => onDeleteValidation(val.id)} className="text-red-400 hover:text-red-300 ml-1">×</button>
                      </span>
                    ))}
                    <button
                      onClick={() => onAddValidationClick(f.id)}
                      className="text-[9px] text-indigo-400 hover:underline cursor-pointer"
                    >
                      + Add
                    </button>
                  </div>
                </td>
                <td className="py-2.5 text-right flex items-center justify-end gap-2">
                  <button
                    onClick={() => onEditField(f)}
                    className="text-slate-500 hover:text-indigo-400 p-1 cursor-pointer"
                    title="Edit Field"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDeleteField(f.id)}
                    className="text-slate-500 hover:text-red-400 p-1 cursor-pointer"
                    title="Delete Field"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
