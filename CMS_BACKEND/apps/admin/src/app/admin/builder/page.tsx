"use client";

import React, { Suspense } from "react";
import { PageBuilderCore, DEFAULT_ELEMENT_PALETTE } from "@/components/builder/page-builder-core";
import { useRouter, useSearchParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";
import { useThemeStyle } from "@/components/theme-style-provider";

function BuilderPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pageId = searchParams ? searchParams.get("id") : null;
  const { themeConfig } = useThemeStyle();

  const [blocks, setBlocks] = React.useState<any[]>([]);
  const [pageTitle, setPageTitle] = React.useState("Custom Campaign Landing");
  const [pageSlug, setPageSlug] = React.useState("custom-campaign");
  const [pageSummary, setPageSummary] = React.useState("Dynamic workspace page");
  const [isSaving, setIsSaving] = React.useState(false);

  // Load page data from DB (2nd priority) or localStorage (1st priority) on mount
  React.useEffect(() => {
    const loadPage = async () => {
      if (pageId) {
        try {
          const res = await apiFetch(`/api/content/pages/${pageId}`);
          if (res) {
            if (res.title) setPageTitle(res.title);
            if (res.slug) setPageSlug(res.slug);
            if (res.summary) setPageSummary(res.summary);
            const content = typeof res.content === "string" ? JSON.parse(res.content) : res.content;
            if (content && content.blocks) setBlocks(content.blocks);
            return;
          }
        } catch (err) {
          console.error("Failed to load page from database:", err);
          toast.error("Failed to load page from database.");
        }
      }

      // Check localStorage if not loading a specific database page ID
      const cached = localStorage.getItem("vista_sandbox_layout");
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (parsed.blocks) setBlocks(parsed.blocks);
          if (parsed.title) setPageTitle(parsed.title);
          if (parsed.slug) setPageSlug(parsed.slug);
          if (parsed.summary) setPageSummary(parsed.summary);
        } catch (e) {
          console.error("Failed to parse cached layout:", e);
        }
      }
    };
    loadPage();
  }, [pageId]);

  const handleSave = async (updatedBlocks: any[], meta: any) => {
    if (!meta.title || !meta.slug) {
      toast.error("Title and Slug are required.");
      return;
    }
    setIsSaving(true);
    try {
      const slug = meta.slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-");
      const payload = {
        title: meta.title,
        slug,
        summary: meta.summary,
        content: { blocks: updatedBlocks },
        status: "DRAFT"
      };

      // 1. Save to database (2nd priority / persistence layer)
      let existingId = pageId;
      if (!existingId) {
        try {
          const checkRes = await apiFetch(`/api/content/pages?slug=${slug}`);
          const records = Array.isArray(checkRes) ? checkRes : (checkRes?.items || checkRes?.data || []);
          const match = records.find((r: any) => r.slug === slug);
          if (match) {
            existingId = match.id;
          }
        } catch (e) {
          console.error("Failed to check existing slug:", e);
        }
      }

      if (existingId) {
        await apiFetch(`/api/content/pages/${existingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        toast.success("Page updated successfully in database!");
      } else {
        await apiFetch("/api/content/pages", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast.success(`Page "${meta.title}" created successfully in database!`);
      }

      // 1.5 Sync active theme configurations to database active theme row
      if (themeConfig) {
        try {
          const themePayload = {
            name: "Active System Theme",
            primaryColor: themeConfig.primaryColor || "oklch(0.505 0.172 142.495)",
            radius: themeConfig.radius || "0.625rem",
            borderWidth: themeConfig.borderWidth || "1px",
            fontFamily: themeConfig.fontFamily || "var(--font-sans)",
            shadowPreset: themeConfig.shadowPreset || "0 4px 20px -2px rgba(21, 128, 61, 0.05), 0 2px 8px -1px rgba(0, 0, 0, 0.02)",
            transitionSpeed: themeConfig.transitionSpeed || "300ms",
            config: themeConfig,
          };
          await apiFetch("/api/themes/active", {
            method: "POST",
            body: JSON.stringify(themePayload),
          });
        } catch (themeErr: any) {
          console.warn("Auto-sync builder active theme to DB failed:", themeErr.message);
        }
      }

      // 2. Cache in localStorage (1st priority)
      localStorage.setItem("vista_sandbox_layout", JSON.stringify({
        blocks: updatedBlocks,
        ...meta,
        slug
      }));

      // Redirect back to content pages list
      router.push("/admin/content");
    } catch (err: any) {
      console.error("Failed to save visual layout:", err);
      toast.error(err.message || "Failed to save layout.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <PageBuilderCore
      initialBlocks={blocks}
      paletteItems={DEFAULT_ELEMENT_PALETTE}
      pageTitle={pageTitle}
      pageSlug={pageSlug}
      pageSummary={pageSummary}
      onPageTitleChange={setPageTitle}
      onPageSlugChange={setPageSlug}
      onPageSummaryChange={setPageSummary}
      onSave={handleSave}
      onAutoSave={(updatedBlocks, meta) => {
        setBlocks(updatedBlocks);
        localStorage.setItem("vista_sandbox_layout", JSON.stringify({
          blocks: updatedBlocks,
          ...meta
        }));
      }}
      isSaving={isSaving}
      onBack={() => router.push("/admin")}
    />
  );
}

export default function BuilderPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-slate-400">Loading Visual Page Builder...</div>}>
      <BuilderPageContent />
    </Suspense>
  );
}
