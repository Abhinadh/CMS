"use client";

import * as React from "react";
import { PageHeader } from "@/components/cms/layout-components";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  useThemeStyle,
  THEME_PRESETS,
  RADIUS_PRESETS
} from "../theme-style-provider";
import {
  Save, Move, Heading, CheckSquare, Settings, ArrowUp, ArrowDown, Trash, Sparkles,
  Layers, Columns, Text, Box, AlertCircle, Calendar as CalIcon, Loader2, HelpCircle, LayoutGrid, ListCollapse, User, List, Eye, Terminal, Info,
  Sliders
} from "lucide-react";
import { cn } from "../../lib/utils";
import { BuilderBlock, PageBuilderCoreProps, PaletteGroup } from "./builder-types";
import { BlockPreviewRenderer } from "./block-preview-renderer";

// ─── Default 3-Group Palette representing all 35 components ───
export const DEFAULT_ELEMENT_PALETTE: PaletteGroup[] = [
  {
    section: "Layout Components (10)",
    items: [
      { type: "page-header", label: "Page Header", icon: LayoutGrid, defaultProps: { title: "Custom Page Header", description: "Header description goes here" } },
      { type: "section-header", label: "Section Header", icon: Columns, defaultProps: { title: "Section Header", description: "Subheading text content" } },
      { type: "page-title", label: "Page Title", icon: Heading, defaultProps: { title: "Workspace Page Title" } },
      { type: "card-container", label: "Card Container", icon: Box, defaultProps: { content: "Container displaying workspace data layout items." } },
      { type: "empty-state", label: "Empty State", icon: Layers, defaultProps: { title: "No staging records", description: "Deploy a node to release layout data" } },
      { type: "loading-state", label: "Loading State", icon: Loader2, defaultProps: { message: "Syncing deployment layout..." } },
      { type: "error-state", label: "Error State", icon: AlertCircle, defaultProps: { title: "Handshake Failed", message: "Database connection handshake timed out." } },
      { type: "status-badge", label: "Status Badge", icon: Info, defaultProps: { status: "Published" } },
      { type: "toolbar", label: "Toolbar", icon: List, defaultProps: { content: "System action toolbar" } },
      { type: "filter-bar", label: "Filter Bar", icon: Settings, defaultProps: { placeholder: "Search records..." } },
    ]
  },
  {
    section: "Base UI Elements (15)",
    items: [
      { type: "button", label: "Button", icon: Play, defaultProps: { label: "Click Action" } },
      { type: "card", label: "Card", icon: Box, defaultProps: { content: "Standard content card body layout." } },
      { type: "input", label: "Textbox Field", icon: Text, defaultProps: { placeholder: "Enter text parameter..." } },
      { type: "textarea", label: "Textarea Field", icon: Text, defaultProps: { placeholder: "Write rich description text..." } },
      { type: "label", label: "Label Element", icon: Heading, defaultProps: { text: "Custom Label Tag" } },
      { type: "select", label: "Select Option", icon: List, defaultProps: { placeholder: "Choose option" } },
      { type: "checkbox", label: "Checkbox Option", icon: CheckSquare, defaultProps: { label: "Check option parameter", checked: false } },
      { type: "radio-group", label: "Radio Group", icon: ListCollapse, defaultProps: { label: "Select choice flag", value: "option-1" } },
      { type: "dialog", label: "Dialog Pop", icon: Settings, defaultProps: { title: "Verification required", description: "This will push content parameters." } },
      { type: "sheet", label: "Side Sheet", icon: Columns, defaultProps: { title: "Sidebar Audit logs", description: "Check API database logs" } },
      { type: "dropdown-menu", label: "Dropdown Menu", icon: List, defaultProps: { label: "Context Options" } },
      { type: "tooltip", label: "Tooltip Hover", icon: HelpCircle, defaultProps: { triggerText: "Hover for details", tooltipText: "Decoupled global info tip" } },
      { type: "tabs", label: "Tabs Panel", icon: Layers, defaultProps: { tab1: "Workspace settings", tab2: "Advanced system" } },
      { type: "accordion", label: "Accordion Item", icon: ListCollapse, defaultProps: { triggerText: "Workspace details accordion", content: "Content details for layout item." } },
      { type: "avatar", label: "Avatar Profile", icon: User, defaultProps: { fallback: "AD" } },
    ]
  },
  {
    section: "Data & Feedback (10)",
    items: [
      { type: "badge", label: "Badge", icon: Info, defaultProps: { text: "Staging Stage" } },
      { type: "table", label: "Table", icon: List, defaultProps: { col1: "ID Code", col2: "Item Name", val1: "N-402", val2: "Campaign Page" } },
      { type: "skeleton", label: "Skeleton Loader", icon: Layers, defaultProps: {} },
      { type: "alert", label: "Alert Box", icon: AlertCircle, defaultProps: { title: "Handshake Check", description: "API services initialized successfully." } },
      { type: "progress", label: "Progress Bar", icon: Play, defaultProps: { value: 65 } },
      { type: "popover", label: "Popover Card", icon: Box, defaultProps: { label: "View Details", content: "Popover panel attributes details." } },
      { type: "calendar", label: "Calendar view", icon: CalIcon, defaultProps: {} },
      { type: "command", label: "Command panel", icon: Terminal, defaultProps: { placeholder: "Search commands..." } },
      { type: "separator", label: "Separator Line", icon: Settings, defaultProps: {} },
    ]
  }
];

function Play({ className }: { className?: string }) {
  return <Move className={className} />;
}

// ─── Small field wrapper ──────────────────────────────────────────────────────
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">{label}</Label>
      {children}
    </div>
  );
}

// ─── Component level styling panels that update central variables dynamically ───
function GlobalCardStyleSection() {
  const { themeConfig, updateThemeConfig } = useThemeStyle();

  return (
    <div className="space-y-4 pt-3 border-t border-border">
      <div className="flex items-center gap-1.5 text-primary">
        <Sparkles className="h-3.5 w-3.5" />
        <p className="text-[10px] font-bold uppercase tracking-wider">Global Card Style</p>
      </div>

      <Field label="Card Background">
        <div className="grid grid-cols-2 gap-1">
          <button onClick={() => updateThemeConfig({ cardBg: "oklch(1 0 0)" })} className="p-1 text-[9px] border rounded bg-white text-black font-medium">Solid White</button>
          <button onClick={() => updateThemeConfig({ cardBg: "oklch(0.97 0.005 240)" })} className="p-1 text-[9px] border rounded bg-slate-50 text-slate-800 font-medium">Soft Slate</button>
        </div>
      </Field>

      <Field label="Card Radius">
        <div className="grid grid-cols-3 gap-1">
          {RADIUS_PRESETS.slice(0, 3).map(r => (
            <button
              key={r.value}
              onClick={() => updateThemeConfig({ cardRadius: r.value })}
              className={cn("p-1 text-[9px] border rounded", themeConfig.cardRadius === r.value ? "border-primary bg-primary/10" : "bg-card")}
            >
              {r.name.split(" ")[0]}
            </button>
          ))}
        </div>
      </Field>
    </div>
  );
}

function GlobalButtonStyleSection() {
  const { themeConfig, updateThemeConfig } = useThemeStyle();

  return (
    <div className="space-y-4 pt-3 border-t border-border">
      <div className="flex items-center gap-1.5 text-primary">
        <Sparkles className="h-3.5 w-3.5" />
        <p className="text-[10px] font-bold uppercase tracking-wider">Global Button Style</p>
      </div>

      <Field label="Button Background">
        <div className="grid grid-cols-3 gap-1">
          {THEME_PRESETS.map(preset => (
            <button
              key={preset.name}
              onClick={() => updateThemeConfig({ btnBg: preset.value })}
              className={cn("p-1 text-[9px] border rounded flex items-center gap-1", themeConfig.btnBg === preset.value ? "border-primary bg-primary/10" : "bg-card")}
            >
              <span className="h-2 w-2 rounded-full block" style={{ backgroundColor: preset.preview }} />
              {preset.name.split(" ")[0]}
            </button>
          ))}
        </div>
      </Field>

      <Field label="Corner Radius">
        <div className="grid grid-cols-3 gap-1">
          {RADIUS_PRESETS.map(r => (
            <button
              key={r.value}
              onClick={() => updateThemeConfig({ btnRadius: r.value })}
              className={cn("p-1 text-[9px] border rounded", themeConfig.btnRadius === r.value ? "border-primary bg-primary/10" : "bg-card")}
            >
              {r.name.split(" ")[0]}
            </button>
          ))}
        </div>
      </Field>
    </div>
  );
}

function GlobalInputStyleSection() {
  const { themeConfig, updateThemeConfig } = useThemeStyle();

  return (
    <div className="space-y-4 pt-3 border-t border-border">
      <div className="flex items-center gap-1.5 text-primary">
        <Sparkles className="h-3.5 w-3.5" />
        <p className="text-[10px] font-bold uppercase tracking-wider">Global Textbox Style</p>
      </div>

      <Field label="Textbox Background">
        <div className="grid grid-cols-3 gap-1">
          <button onClick={() => updateThemeConfig({ inputBg: "oklch(1 0 0)" })} className="p-1 text-[9px] border rounded bg-white">White</button>
          <button onClick={() => updateThemeConfig({ inputBg: "oklch(0.97 0.005 240)" })} className="p-1 text-[9px] border rounded bg-slate-50">Soft Slate</button>
          <button onClick={() => updateThemeConfig({ inputBg: "oklch(0.96 0.015 140)" })} className="p-1 text-[9px] border rounded bg-emerald-50">Soft Mint</button>
        </div>
      </Field>

      <Field label="Corner Radius">
        <div className="grid grid-cols-3 gap-1">
          {RADIUS_PRESETS.map(r => (
            <button
              key={r.value}
              onClick={() => updateThemeConfig({ inputRadius: r.value })}
              className={cn("p-1 text-[9px] border rounded", themeConfig.inputRadius === r.value ? "border-primary bg-primary/10" : "bg-card")}
            >
              {r.name.split(" ")[0]}
            </button>
          ))}
        </div>
      </Field>
    </div>
  );
}

function GlobalCheckboxStyleSection() {
  const { themeConfig, updateThemeConfig } = useThemeStyle();

  return (
    <div className="space-y-4 pt-3 border-t border-border">
      <div className="flex items-center gap-1.5 text-primary">
        <Sparkles className="h-3.5 w-3.5" />
        <p className="text-[10px] font-bold uppercase tracking-wider">Global Checkbox Style</p>
      </div>

      <Field label="Checkbox Color">
        <div className="grid grid-cols-3 gap-1">
          {THEME_PRESETS.map(preset => (
            <button
              key={preset.name}
              onClick={() => updateThemeConfig({ chkBg: preset.value })}
              className={cn("p-1 text-[9px] border rounded flex items-center gap-1", themeConfig.chkBg === preset.value ? "border-primary bg-primary/10" : "bg-card")}
            >
              <span className="h-2 w-2 rounded-full block" style={{ backgroundColor: preset.preview }} />
              {preset.name.split(" ")[0]}
            </button>
          ))}
        </div>
      </Field>
    </div>
  );
}

function GlobalLayoutComponentsStyleSection() {
  const { themeConfig, updateThemeConfig } = useThemeStyle();

  return (
    <div className="space-y-4 pt-3 border-t border-border">
      <div className="flex items-center gap-1.5 text-primary">
        <Sparkles className="h-3.5 w-3.5" />
        <p className="text-[10px] font-bold uppercase tracking-wider">Global Layout Style</p>
      </div>

      <Field label="Page Title Color">
        <input
          type="text"
          value={themeConfig.pageTitleColor || ""}
          onChange={(e) => updateThemeConfig({ pageTitleColor: e.target.value })}
          className="h-8 w-full rounded border px-2 text-xs bg-background"
        />
      </Field>

      <Field label="Toolbar Background">
        <input
          type="text"
          value={themeConfig.toolbarBg || ""}
          onChange={(e) => updateThemeConfig({ toolbarBg: e.target.value })}
          className="h-8 w-full rounded border px-2 text-xs bg-background"
        />
      </Field>
    </div>
  );
}

function GlobalCalendarStyleSection() {
  const { themeConfig, updateThemeConfig } = useThemeStyle();

  return (
    <div className="space-y-4 pt-3 border-t border-border">
      <div className="flex items-center gap-1.5 text-primary">
        <Sparkles className="h-3.5 w-3.5" />
        <p className="text-[10px] font-bold uppercase tracking-wider">Global Calendar Style</p>
      </div>

      <Field label="Calendar Background">
        <input
          type="text"
          value={themeConfig.calBg || ""}
          onChange={(e) => updateThemeConfig({ calBg: e.target.value })}
          className="h-7 w-full rounded border px-2 text-[10px] bg-background"
        />
      </Field>

      <Field label="Calendar Border Color">
        <input
          type="text"
          value={themeConfig.calBorder || ""}
          onChange={(e) => updateThemeConfig({ calBorder: e.target.value })}
          className="h-7 w-full rounded border px-2 text-[10px] bg-background"
        />
      </Field>

      <Field label="Calendar Border Size">
        <select
          value={themeConfig.calBorderWidth || "1px"}
          onChange={(e) => updateThemeConfig({ calBorderWidth: e.target.value })}
          className="h-7 w-full rounded border px-2 text-[10px] bg-background"
        >
          <option value="0px">None</option>
          <option value="1px">Thin (1px)</option>
          <option value="2px">Medium (2px)</option>
          <option value="3px">Thick (3px)</option>
        </select>
      </Field>
    </div>
  );
}

// ─── Simple inspector (only shows content updates + global style panels) ───
export function SimpleInspector({
  block,
  onUpdate,
  onDelete,
  onMove,
  isFirst,
  isLast,
  routerPush,
  pageId,
}: {
  block: BuilderBlock;
  onUpdate: (key: string, value: any) => void;
  onDelete: () => void;
  onMove: (dir: "up" | "down") => void;
  isFirst: boolean;
  isLast: boolean;
  routerPush?: (href: string) => void;
  pageId?: string;
}) {
  const p = block.properties || {};

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">{block.type} Block</p>
          <p className="text-[9px] text-muted-foreground mt-0.5 font-mono">{block.id.slice(0, 14)}...</p>
        </div>
        <div className="flex items-center gap-0.5">
          <Button variant="ghost" size="icon" disabled={isFirst} onClick={() => onMove("up")} className="h-7 w-7 rounded-lg">
            <ArrowUp className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" disabled={isLast} onClick={() => onMove("down")} className="h-7 w-7 rounded-lg">
            <ArrowDown className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" onClick={onDelete} className="h-7 w-7 rounded-lg text-rose-500 hover:bg-rose-50">
            <Trash className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <Separator />

      {/* Properties editing panels per block category */}
      <div className="space-y-3">
        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Properties</p>

        {/* Layout Components Properties */}
        {(block.type === "page-header" || block.type === "section-header" || block.type === "empty-state" || block.type === "error-state" || block.type === "alert") && (
          <>
            <Field label="Heading / Title"><Input value={p.title || ""} onChange={e => onUpdate("title", e.target.value)} className="h-8 text-xs" /></Field>
            <Field label="Description / Message"><Input value={p.description || p.message || ""} onChange={e => onUpdate(p.description !== undefined ? "description" : "message", e.target.value)} className="h-8 text-xs" /></Field>
          </>
        )}

        {block.type === "page-title" && (
          <Field label="Title Text"><Input value={p.title || ""} onChange={e => onUpdate("title", e.target.value)} className="h-8 text-xs" /></Field>
        )}

        {(block.type === "card-container" || block.type === "card" || block.type === "toolbar" || block.type === "popover") && (
          <Field label="Content Text"><Input value={p.content || ""} onChange={e => onUpdate("content", e.target.value)} className="h-8 text-xs" /></Field>
        )}

        {block.type === "loading-state" && (
          <Field label="Spinner Message"><Input value={p.message || ""} onChange={e => onUpdate("message", e.target.value)} className="h-8 text-xs" /></Field>
        )}

        {block.type === "status-badge" && (
          <Field label="Status Value"><Input value={p.status || ""} onChange={e => onUpdate("status", e.target.value)} className="h-8 text-xs" /></Field>
        )}

        {block.type === "filter-bar" && (
          <Field label="Search Placeholder"><Input value={p.placeholder || ""} onChange={e => onUpdate("placeholder", e.target.value)} className="h-8 text-xs" /></Field>
        )}

        {/* Base UI Element Properties */}
        {block.type === "button" && (
          <Field label="Button Label"><Input value={p.label || ""} onChange={e => onUpdate("label", e.target.value)} className="h-8 text-xs" /></Field>
        )}

        {(block.type === "input" || block.type === "textarea" || block.type === "command") && (
          <Field label="Field Placeholder"><Input value={p.placeholder || ""} onChange={e => onUpdate("placeholder", e.target.value)} className="h-8 text-xs" /></Field>
        )}

        {block.type === "label" && (
          <Field label="Label Tag Text"><Input value={p.text || ""} onChange={e => onUpdate("text", e.target.value)} className="h-8 text-xs" /></Field>
        )}

        {block.type === "checkbox" && (
          <>
            <Field label="Checkbox Label"><Input value={p.label || ""} onChange={e => onUpdate("label", e.target.value)} className="h-8 text-xs" /></Field>
            <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input type="checkbox" checked={p.checked || false} onChange={e => onUpdate("checked", e.target.checked)} className="h-4 w-4" />
              Default Checked
            </label>
          </>
        )}

        {block.type === "radio-group" && (
          <>
            <Field label="Radio Option Label"><Input value={p.label || ""} onChange={e => onUpdate("label", e.target.value)} className="h-8 text-xs" /></Field>
          </>
        )}

        {block.type === "dropdown-menu" && (
          <Field label="Dropdown Title Label"><Input value={p.label || ""} onChange={e => onUpdate("label", e.target.value)} className="h-8 text-xs" /></Field>
        )}

        {block.type === "tooltip" && (
          <>
            <Field label="Trigger Label text"><Input value={p.triggerText || ""} onChange={e => onUpdate("triggerText", e.target.value)} className="h-8 text-xs" /></Field>
            <Field label="Tooltip Hint text"><Input value={p.tooltipText || ""} onChange={e => onUpdate("tooltipText", e.target.value)} className="h-8 text-xs" /></Field>
          </>
        )}

        {block.type === "tabs" && (
          <>
            <Field label="Tab 1 Title"><Input value={p.tab1 || ""} onChange={e => onUpdate("tab1", e.target.value)} className="h-8 text-xs" /></Field>
            <Field label="Tab 2 Title"><Input value={p.tab2 || ""} onChange={e => onUpdate("tab2", e.target.value)} className="h-8 text-xs" /></Field>
          </>
        )}

        {block.type === "accordion" && (
          <>
            <Field label="Accordion Header title"><Input value={p.triggerText || ""} onChange={e => onUpdate("triggerText", e.target.value)} className="h-8 text-xs" /></Field>
            <Field label="Accordion Panel Content text"><Input value={p.content || ""} onChange={e => onUpdate("content", e.target.value)} className="h-8 text-xs" /></Field>
          </>
        )}

        {block.type === "avatar" && (
          <Field label="Avatar letters Fallback"><Input value={p.fallback || ""} onChange={e => onUpdate("fallback", e.target.value)} className="h-8 text-xs" /></Field>
        )}

        {block.type === "badge" && (
          <Field label="Badge Label text"><Input value={p.text || ""} onChange={e => onUpdate("text", e.target.value)} className="h-8 text-xs" /></Field>
        )}

        {block.type === "progress" && (
          <Field label="Progress value percentage (0-100)"><Input type="number" min="0" max="100" value={p.value || 0} onChange={e => onUpdate("value", parseInt(e.target.value) || 0)} className="h-8 text-xs" /></Field>
        )}
      </div>

      {/* Global styling overrides panel linked to the active selected block */}
      {block.type === "button" && <GlobalButtonStyleSection />}
      {block.type === "card" && <GlobalCardStyleSection />}
      {block.type === "card-container" && <GlobalCardStyleSection />}
      {block.type === "input" && <GlobalInputStyleSection />}
      {block.type === "textarea" && <GlobalInputStyleSection />}
      {block.type === "checkbox" && <GlobalCheckboxStyleSection />}
      {block.type === "calendar" && <GlobalCalendarStyleSection />}
      {(block.type === "page-header" || block.type === "section-header" || block.type === "page-title" || block.type === "toolbar") && <GlobalLayoutComponentsStyleSection />}

      {/* Deep Link Redirection to Component Customizer Page */}
      {routerPush && (
        <div className="pt-3 border-t border-border mt-2">
          <Button
            variant="outline"
            size="xs"
            className="w-full text-[10px] rounded-lg border-primary/30 hover:bg-primary/5 flex items-center justify-center gap-1.5 py-1.5 font-bold"
            onClick={() => {
              routerPush(`/content/pages/${block.type}-demo?from=builder${pageId ? `&pageId=${pageId}` : ""}`);
            }}
          >
            <Sliders className="h-3 w-3 text-primary animate-pulse" />
            <span>Open Full {block.type.toUpperCase()} Customizer Page</span>
          </Button>
        </div>
      )}
    </div>
  );
}

// ─── Main PageBuilderCore component ──────────────────────────────────────────────
export function PageBuilderCore({
  initialBlocks = [],
  paletteItems,
  pageTitle,
  pageSlug,
  pageSummary,
  onPageTitleChange,
  onPageSlugChange,
  onPageSummaryChange,
  onSave,
  onAutoSave,
  onBack,
  isSaving = false
}: PageBuilderCoreProps) {

  const [blocks, setBlocks] = React.useState<BuilderBlock[]>(initialBlocks);
  const [selectedBlockId, setSelectedBlockId] = React.useState<string | null>(null);

  React.useEffect(() => {
    setBlocks(initialBlocks);
  }, [initialBlocks]);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const type = e.dataTransfer.getData("application/react-builder-type");
    const propsStr = e.dataTransfer.getData("application/react-builder-props");
    if (!type) return;
    const newBlock: BuilderBlock = {
      id: `block-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      type,
      properties: propsStr ? JSON.parse(propsStr) : {},
    };
    const updated = [...blocks, newBlock];
    setBlocks(updated);
    setSelectedBlockId(newBlock.id);
    if (onAutoSave) {
      onAutoSave(updated, { title: pageTitle, slug: pageSlug, summary: pageSummary });
    }
  };

  const updateBlock = (key: string, value: any) => {
    if (!selectedBlockId) return;
    const updated = blocks.map(b => b.id === selectedBlockId ? { ...b, properties: { ...b.properties, [key]: value } } : b);
    setBlocks(updated);
    if (onAutoSave) {
      onAutoSave(updated, { title: pageTitle, slug: pageSlug, summary: pageSummary });
    }
  };

  const deleteBlock = (bid: string) => {
    const updated = blocks.filter(b => b.id !== bid);
    setBlocks(updated);
    if (selectedBlockId === bid) setSelectedBlockId(null);
    if (onAutoSave) {
      onAutoSave(updated, { title: pageTitle, slug: pageSlug, summary: pageSummary });
    }
  };

  const moveBlock = (idx: number, dir: "up" | "down") => {
    const ti = dir === "up" ? idx - 1 : idx + 1;
    if (ti < 0 || ti >= blocks.length) return;
    const updated = [...blocks];
    [updated[idx], updated[ti]] = [updated[ti], updated[idx]];
    setBlocks(updated);
    if (onAutoSave) {
      onAutoSave(updated, { title: pageTitle, slug: pageSlug, summary: pageSummary });
    }
  };

  const selectedBlock = blocks.find(b => b.id === selectedBlockId) || null;
  const selectedIdx = blocks.findIndex(b => b.id === selectedBlockId);

  return (
    <div className="space-y-5 animate-fade-in pb-12">
      {/* ── Page header ── */}
      <PageHeader
        title="Visual Page Builder"
        description="Design components globally. Drag elements to canvas, select elements to customize and style components globally."
        actions={
          <div className="flex gap-2">
            {onBack && (
              <Button onClick={onBack} variant="outline" className="rounded-[var(--radius)] h-8 border-border">
                <Eye className="h-4 w-4 mr-1 text-muted-foreground" />
                Back to Sandbox
              </Button>
            )}
            <Button onClick={() => onSave(blocks, { title: pageTitle, slug: pageSlug, summary: pageSummary })} disabled={isSaving} className="gap-2 bg-primary text-primary-foreground rounded-[var(--radius)] h-8 shadow-sm">
              <Save className="h-4 w-4" />
              {isSaving ? "Saving..." : "Save Page Layout"}
            </Button>
          </div>
        }
      />

      {/* ── Page Metadata Panel ── */}
      <Card className="card-premium-shadow w-full bg-card border-border">
        <CardContent className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Page Title</Label>
            <Input
              value={pageTitle}
              onChange={e => onPageTitleChange(e.target.value)}
              className="h-9 rounded-[var(--radius)] bg-background border-border text-sm"
              placeholder="e.g. Campaign Landing Page"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">URL Slug</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono text-muted-foreground">/</span>
              <Input
                value={pageSlug}
                onChange={e => onPageSlugChange(e.target.value)}
                className="h-9 rounded-[var(--radius)] bg-background border-border text-sm pl-6"
                placeholder="e.g. campaign-landing"
              />
            </div>
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Page Summary</Label>
            <Input
              value={pageSummary}
              onChange={e => onPageSummaryChange(e.target.value)}
              className="h-9 rounded-[var(--radius)] bg-background border-border text-sm"
              placeholder="Brief description shown in listings..."
            />
          </div>
        </CardContent>
      </Card>

      {/* ── Builder workspace layout ── */}
      <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr_280px] gap-5 items-start">

        {/* LEFT: Element palette drawers */}
        <div className="space-y-4 max-h-[75vh] overflow-y-auto pr-2 pb-6 border-r border-border/40">
          {paletteItems.map(group => (
            <div key={group.section} className="space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground px-1 mb-1">{group.section}</p>
              <div className="grid grid-cols-1 gap-1">
                {group.items.map(item => (
                  <div
                    key={item.type}
                    draggable
                    onDragStart={e => {
                      e.dataTransfer.setData("application/react-builder-type", item.type);
                      e.dataTransfer.setData("application/react-builder-props", JSON.stringify(item.defaultProps));
                    }}
                    className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-[var(--radius)] border border-border bg-card hover:bg-muted/40 hover:border-primary/30 cursor-grab active:cursor-grabbing transition-all select-none"
                  >
                    <span className="h-6 w-6 rounded-md flex items-center justify-center shrink-0" style={{ backgroundColor: "color-mix(in oklch, var(--primary) 12%, transparent)", color: "var(--primary)" }}>
                      <item.icon className="h-3.5 w-3.5" />
                    </span>
                    <span className="text-[11px] font-semibold text-foreground truncate">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* Quick theme control panel */}
          <GlobalCardStyleSection />
        </div>

        {/* CENTER: Drop staging zone */}
        <div
          onDrop={handleDrop}
          onDragOver={e => e.preventDefault()}
          className="theme-preview-canvas min-h-[75vh] rounded-[var(--radius)] border-2 border-dashed border-border/60 bg-muted/5 p-5 flex flex-col gap-3 relative transition-all"
        >
          {blocks.length === 0 ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8">
              <Move className="h-10 w-10 text-muted-foreground/30 mb-3" />
              <p className="text-sm font-bold text-foreground">Layout staging area</p>
              <p className="text-xs text-muted-foreground mt-1 max-w-[220px]">Drag components from the left trays and release them inside this staging zone to build.</p>
            </div>
          ) : (
            blocks.map((block, idx) => {
              const isSelected = block.id === selectedBlockId;
              return (
                <div
                  key={block.id}
                  onClick={() => setSelectedBlockId(block.id)}
                  className={cn(
                    "relative p-4 rounded-[var(--radius)] border transition-all cursor-pointer group",
                    isSelected ? "border-primary bg-primary/[0.02] ring-1 ring-primary/30 shadow-sm" : "border-border/50 bg-card/80 hover:border-border"
                  )}
                >
                  <div className="absolute right-2 top-2 hidden group-hover:flex items-center gap-0.5 bg-card border border-border rounded-lg shadow-sm p-0.5 z-10">
                    <Button variant="ghost" size="icon" disabled={idx === 0} onClick={(e: React.MouseEvent) => { e.stopPropagation(); moveBlock(idx, "up"); }} className="h-6 w-6 rounded-md">
                      <ArrowUp className="h-3 w-3" />
                    </Button>
                    <Button variant="ghost" size="icon" disabled={idx === blocks.length - 1} onClick={(e: React.MouseEvent) => { e.stopPropagation(); moveBlock(idx, "down"); }} className="h-6 w-6 rounded-md">
                      <ArrowDown className="h-3 w-3" />
                    </Button>
                    <Separator orientation="vertical" className="h-4 mx-0.5" />
                    <Button variant="ghost" size="icon" onClick={(e: React.MouseEvent) => { e.stopPropagation(); deleteBlock(block.id); }} className="h-6 w-6 rounded-md text-rose-500 hover:bg-rose-50">
                      <Trash className="h-3 w-3" />
                    </Button>
                  </div>

                  <span className="absolute top-2 left-3 text-[8px] font-mono font-bold text-muted-foreground/50 uppercase tracking-wider">{block.type} element</span>

                  <div className="mt-4">
                    <BlockPreviewRenderer block={block} />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* RIGHT: Inspector sidebar panel */}
        <div className="rounded-[var(--radius)] border border-border bg-card shadow-sm p-4 overflow-y-auto max-h-[75vh] sticky top-6">
          {selectedBlock ? (
            <SimpleInspector
              block={selectedBlock}
              onUpdate={updateBlock}
              onDelete={() => deleteBlock(selectedBlock.id)}
              onMove={dir => moveBlock(selectedIdx, dir)}
              isFirst={selectedIdx === 0}
              isLast={selectedIdx === blocks.length - 1}
            />
          ) : (
            <div className="text-center py-12 text-muted-foreground space-y-3">
              <Settings className="h-8 w-8 text-muted-foreground/30 mx-auto" />
              <div>
                <p className="text-xs font-bold">No component selected</p>
                <p className="text-[10px] mt-1">Select any staging block in the drop-zone canvas to edit content attributes and design its global component style presets.</p>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
