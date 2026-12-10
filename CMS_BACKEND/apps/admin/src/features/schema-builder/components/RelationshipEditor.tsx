import React from 'react';
import { Trash2 } from 'lucide-react';

interface RelationshipEditorProps {
  relationships: any[];
  onAddClick: () => void;
  onDeleteRelationship: (id: string) => void;
}

export default function RelationshipEditor({
  relationships,
  onAddClick,
  onDeleteRelationship
}: RelationshipEditorProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-400">Relationships</h4>
        <button
          onClick={onAddClick}
          className="text-[9px] bg-slate-900 border border-white/5 px-2 py-0.5 rounded text-indigo-300 hover:bg-slate-800 cursor-pointer"
        >
          + Link Collection
        </button>
      </div>
      <div className="space-y-1.5">
        {relationships?.map((rel: any) => (
          <div key={rel.id} className="flex justify-between items-center p-2 rounded bg-slate-950/20 border border-white/5 text-[10px]">
            <div>
              <span className="font-bold text-indigo-400">{rel.relationName}</span>
              <span className="text-slate-500 text-[9px] ml-2">({rel.relationType} to {rel.targetCollection?.name})</span>
            </div>
            <button onClick={() => onDeleteRelationship(rel.id)} className="text-slate-500 hover:text-red-400 cursor-pointer">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
