"use client";

import { FormBuilderModule } from "@/features/form-builder/FormBuilderModule";

export default function FormsPage() {
  return (
    <div className="w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Form Builder</h1>
        <p className="text-slate-400">Design dynamic forms and manage JSON schemas visually.</p>
      </div>
      <FormBuilderModule />
    </div>
  );
}
