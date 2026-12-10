"use client";

import React from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeStyleProvider } from "@/components/theme-style-provider";
import { Toaster } from "@/components/ui/sonner";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
      <ThemeStyleProvider>
        <AdminShell>{children}</AdminShell>
        <Toaster position="top-right" richColors visibleToasts={3} />
      </ThemeStyleProvider>
    </ThemeProvider>
  );
}
