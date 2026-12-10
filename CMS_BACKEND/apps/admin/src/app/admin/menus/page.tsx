"use client";

import { MenuBuilderModule } from "@/features/menu-builder/MenuBuilderModule";

export default function MenusPage() {
  return (
    <div className="w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Menu Builder</h1>
        <p className="text-slate-400">Create menu containers and nested application navigation.</p>
      </div>
      <MenuBuilderModule />
    </div>
  );
}
