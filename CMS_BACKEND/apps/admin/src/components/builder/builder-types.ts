import * as React from "react";

export interface BuilderBlock {
  id: string;
  type: string;
  properties: any;
}

export interface PaletteItem {
  type: string;
  label: string;
  icon: React.ComponentType<any>;
  defaultProps: any;
}

export interface PaletteGroup {
  section: string;
  items: PaletteItem[];
}

export interface PageBuilderCoreProps {
  initialBlocks?: BuilderBlock[];
  paletteItems: PaletteGroup[];
  pageTitle: string;
  pageSlug: string;
  pageSummary: string;
  onPageTitleChange: (val: string) => void;
  onPageSlugChange: (val: string) => void;
  onPageSummaryChange: (val: string) => void;
  onSave: (blocks: BuilderBlock[], metadata: { title: string; slug: string; summary: string }) => Promise<void>;
  onAutoSave?: (blocks: BuilderBlock[], metadata: { title: string; slug: string; summary: string }) => void;
  onBack?: () => void;
  isSaving?: boolean;
}
