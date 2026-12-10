"use client";

import { CmsModulesModule } from "@/features/modules/CmsModulesModule";

export default function ModulesPage() {
  return (
    <div className="w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">CMS Modules</h1>
        <p className="text-slate-400">Activate and manage built-in CMS modules.</p>
      </div>
      <CmsModulesModule />
    </div>
  );
}
