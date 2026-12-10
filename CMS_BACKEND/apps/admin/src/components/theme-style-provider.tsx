"use client";

import * as React from "react";
import { useTheme } from "@/components/theme-provider";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";


export interface ThemeConfig {
  primaryColor: string; // oklch color string
  secondaryColor: string;
  backgroundColor: string;
  cardColor: string;
  borderColor: string;
  textColor: string;
  mutedTextColor: string;
  radius: string; // e.g. "0.625rem"
  borderWidth: string; // e.g. "1px"
  fontFamily: string; // font family name or variable
  shadowPreset: string; // shadow style
  transitionSpeed: string; // transition duration
  sidebarTheme: "light" | "dark" | "primary";

  // Component-Specific Decoupled Styles
  btnBg: string;
  btnText: string;
  btnRadius: string;
  btnFont: string;
  btnBorder: string;
  btnBorderWidth: string;

  inputBg: string;
  inputBorder: string;
  inputBorderWidth: string;
  inputText: string;
  inputRadius: string;
  inputFont: string;

  chkBg: string;
  chkBorder: string;
  chkBorderWidth: string;
  chkText: string;
  chkRadius: string;
  chkFont: string;

  // Card
  cardBg: string;
  cardBorder: string;
  cardBorderWidth: string;
  cardRadius: string;
  cardShadow: string;

  // Textarea
  textareaBg: string;
  textareaBorder: string;
  textareaBorderWidth: string;
  textareaText: string;
  textareaRadius: string;

  // Label
  labelText: string;
  labelFont: string;

  // Select
  selectBg: string;
  selectBorder: string;
  selectBorderWidth: string;
  selectText: string;
  selectRadius: string;

  // Radio
  radioBg: string;
  radioBorder: string;
  radioBorderWidth: string;
  radioText: string;

  // Dialog & Sheet
  dialogBg: string;
  dialogBorder: string;
  dialogBorderWidth: string;
  dialogRadius: string;

  // Popover & Tooltip & Dropdown Menu
  popBg: string;
  popBorder: string;
  popBorderWidth: string;
  popRadius: string;

  // Tabs
  tabsBg: string;
  tabsActiveBg: string;
  tabsRadius: string;
  tabsBorder: string;
  tabsBorderWidth: string;

  // Accordion
  accordionBorder: string;
  accordionBorderWidth: string;
  accordionText: string;

  // Avatar
  avatarRadius: string;
  avatarBorder: string;
  avatarBorderWidth: string;

  // Badge
  badgeBg: string;
  badgeText: string;
  badgeRadius: string;
  badgeBorder: string;
  badgeBorderWidth: string;

  // Table
  tableBorder: string;
  tableBorderWidth: string;
  tableHeaderBg: string;

  // Skeleton
  skeletonBg: string;

  // Alert
  alertBg: string;
  alertBorder: string;
  alertBorderWidth: string;
  alertText: string;

  // Progress
  progressBg: string;
  progressIndicator: string;

  // Calendar
  calBg: string;
  calBorder: string;
  calBorderWidth: string;
  calRadius: string;

  // Command
  cmdBg: string;
  cmdBorder: string;
  cmdBorderWidth: string;
  cmdRadius: string;

  // Separator
  sepColor: string;
  sepHeight: string;

  // Reusable Layout Components
  pageTitleColor: string;
  pageTitleFont: string;
  pageHeaderBorder: string;
  pageHeaderBorderWidth: string;
  sectionHeaderBorder: string;
  sectionHeaderBorderWidth: string;
  emptyStateBg: string;
  emptyStateBorder: string;
  emptyStateBorderWidth: string;
  emptyStateRadius: string;
  loadingStateColor: string;
  errorStateBg: string;
  errorStateBorder: string;
  errorStateBorderWidth: string;
  errorStateRadius: string;
  statusBadgeRadius: string;
  toolbarBg: string;
  toolbarBorder: string;
  toolbarBorderWidth: string;
  toolbarRadius: string;
}

export const THEME_PRESETS = [
  { name: "Emerald Slate", value: "oklch(0.505 0.172 142.495)", preview: "#15803d" },
  { name: "Ocean Blue", value: "oklch(0.58 0.16 230)", preview: "#0284c7" },
  { name: "Indigo Royal", value: "oklch(0.52 0.20 270)", preview: "#4f46e5" },
  { name: "Rose Velvet", value: "oklch(0.55 0.23 12)", preview: "#e11d48" },
  { name: "Amber Gold", value: "oklch(0.68 0.16 75)", preview: "#d97706" },
  { name: "Amethyst Violet", value: "oklch(0.48 0.22 295)", preview: "#7c3aed" },
];

export const RADIUS_PRESETS = [
  { name: "Sharp (0px)", value: "0rem" },
  { name: "Compact (6px)", value: "0.375rem" },
  { name: "CMS Default (10px)", value: "0.625rem" },
  { name: "Soft (16px)", value: "1rem" },
  { name: "Pill (24px)", value: "1.5rem" },
];

export const BORDER_WIDTH_PRESETS = [
  { name: "Thin (1px)", value: "1px" },
  { name: "Medium (2px)", value: "2px" },
  { name: "Thick (3px)", value: "3px" },
];

export const FONT_PRESETS = [
  { name: "Inter (Default)", value: "var(--font-sans)" },
  { name: "Serif Classic", value: "serif" },
  { name: "Mono Technical", value: "monospace" },
];

export const SHADOW_PRESETS = [
  { name: "Flat (No Shadow)", value: "none" },
  { name: "Default Subtle", value: "0 1px 3px 0 rgba(0,0,0,0.1)" },
  { name: "Premium Elevated", value: "0 4px 20px -2px rgba(21, 128, 61, 0.05), 0 2px 8px -1px rgba(0, 0, 0, 0.02)" },
];

export const TRANSITION_PRESETS = [
  { name: "Instant (0ms)", value: "0ms" },
  { name: "Fast (150ms)", value: "150ms" },
  { name: "Smooth (300ms)", value: "300ms" },
  { name: "Slow (500ms)", value: "500ms" },
];

export interface SavedTheme {
  id: string;
  name: string;
  config: ThemeConfig;
  createdAt: string;
}

export const DEFAULT_THEME: ThemeConfig = {
  primaryColor: "oklch(0.505 0.172 142.495)",
  secondaryColor: "oklch(0.96 0.01 240)",
  backgroundColor: "oklch(0.99 0.003 240)",
  cardColor: "oklch(1 0 0)",
  borderColor: "oklch(0.92 0.01 240)",
  textColor: "oklch(0.18 0.012 240)",
  mutedTextColor: "oklch(0.55 0.01 240)",
  radius: "0.625rem",
  borderWidth: "1px",
  fontFamily: "var(--font-sans)",
  shadowPreset: "0 4px 20px -2px rgba(21, 128, 61, 0.05), 0 2px 8px -1px rgba(0, 0, 0, 0.02)",
  transitionSpeed: "300ms",
  sidebarTheme: "light",

  btnBg: "oklch(0.505 0.172 142.495)",
  btnText: "oklch(1 0 0)",
  btnRadius: "0.625rem",
  btnFont: "var(--font-sans)",
  btnBorder: "transparent",
  btnBorderWidth: "0px",

  inputBg: "oklch(1 0 0)",
  inputBorder: "oklch(0.92 0.01 240)",
  inputBorderWidth: "1px",
  inputText: "oklch(0.18 0.012 240)",
  inputRadius: "0.625rem",
  inputFont: "var(--font-sans)",

  chkBg: "oklch(0.505 0.172 142.495)",
  chkBorder: "oklch(0.92 0.01 240)",
  chkBorderWidth: "1px",
  chkText: "oklch(0.18 0.012 240)",
  chkRadius: "0.25rem",
  chkFont: "var(--font-sans)",

  cardBg: "oklch(1 0 0)",
  cardBorder: "oklch(0.92 0.01 240)",
  cardBorderWidth: "1px",
  cardRadius: "0.625rem",
  cardShadow: "0 4px 20px -2px rgba(21, 128, 61, 0.05), 0 2px 8px -1px rgba(0, 0, 0, 0.02)",

  textareaBg: "oklch(1 0 0)",
  textareaBorder: "oklch(0.92 0.01 240)",
  textareaBorderWidth: "1px",
  textareaText: "oklch(0.18 0.012 240)",
  textareaRadius: "0.625rem",

  labelText: "oklch(0.18 0.012 240)",
  labelFont: "var(--font-sans)",

  selectBg: "oklch(1 0 0)",
  selectBorder: "oklch(0.92 0.01 240)",
  selectBorderWidth: "1px",
  selectText: "oklch(0.18 0.012 240)",
  selectRadius: "0.625rem",

  radioBg: "oklch(0.505 0.172 142.495)",
  radioBorder: "oklch(0.92 0.01 240)",
  radioBorderWidth: "1px",
  radioText: "oklch(0.18 0.012 240)",

  dialogBg: "oklch(1 0 0)",
  dialogBorder: "oklch(0.92 0.01 240)",
  dialogBorderWidth: "1px",
  dialogRadius: "0.75rem",

  popBg: "oklch(1 0 0)",
  popBorder: "oklch(0.92 0.01 240)",
  popBorderWidth: "1px",
  popRadius: "0.5rem",

  tabsBg: "oklch(0.96 0.01 240)",
  tabsActiveBg: "oklch(1 0 0)",
  tabsRadius: "0.5rem",
  tabsBorder: "transparent",
  tabsBorderWidth: "0px",

  accordionBorder: "oklch(0.92 0.01 240)",
  accordionBorderWidth: "1px",
  accordionText: "oklch(0.18 0.012 240)",

  avatarRadius: "9999px",
  avatarBorder: "oklch(0.92 0.01 240)",
  avatarBorderWidth: "1px",

  badgeBg: "oklch(0.505 0.172 142.495)",
  badgeText: "oklch(1 0 0)",
  badgeRadius: "9999px",
  badgeBorder: "transparent",
  badgeBorderWidth: "0px",

  tableBorder: "oklch(0.92 0.01 240)",
  tableBorderWidth: "1px",
  tableHeaderBg: "oklch(0.98 0.005 240)",

  skeletonBg: "oklch(0.92 0.01 240)",

  alertBg: "oklch(0.99 0.003 240)",
  alertBorder: "oklch(0.92 0.01 240)",
  alertBorderWidth: "1px",
  alertText: "oklch(0.18 0.012 240)",

  progressBg: "oklch(0.92 0.01 240)",
  progressIndicator: "oklch(0.505 0.172 142.495)",

  calBg: "oklch(1 0 0)",
  calBorder: "oklch(0.92 0.01 240)",
  calBorderWidth: "1px",
  calRadius: "0.625rem",

  cmdBg: "oklch(1 0 0)",
  cmdBorder: "oklch(0.92 0.01 240)",
  cmdBorderWidth: "1px",
  cmdRadius: "0.625rem",

  sepColor: "oklch(0.92 0.01 240)",
  sepHeight: "1px",

  pageTitleColor: "oklch(0.18 0.012 240)",
  pageTitleFont: "var(--font-sans)",
  pageHeaderBorder: "oklch(0.92 0.01 240)",
  pageHeaderBorderWidth: "1px",
  sectionHeaderBorder: "oklch(0.92 0.01 240)",
  sectionHeaderBorderWidth: "1px",
  emptyStateBg: "rgba(0, 0, 0, 0.02)",
  emptyStateBorder: "oklch(0.92 0.01 240)",
  emptyStateBorderWidth: "1px",
  emptyStateRadius: "0.75rem",
  loadingStateColor: "oklch(0.505 0.172 142.495)",
  errorStateBg: "rgba(225, 29, 72, 0.05)",
  errorStateBorder: "rgba(225, 29, 72, 0.2)",
  errorStateBorderWidth: "1px",
  errorStateRadius: "0.75rem",
  statusBadgeRadius: "9999px",
  toolbarBg: "oklch(1 0 0)",
  toolbarBorder: "oklch(0.92 0.01 240)",
  toolbarBorderWidth: "1px",
  toolbarRadius: "0.75rem",
};

interface ThemeStyleContextType {
  themeConfig: ThemeConfig;
  updateThemeConfig: (config: Partial<ThemeConfig>) => void;
  isLoading: boolean;
  syncStatus: "idle" | "saving" | "saved" | "error";
  savedThemes: SavedTheme[];
  saveCustomTheme: (name: string) => Promise<boolean>;
  deleteCustomTheme: (id: string) => void;
  revertToDefaultTheme: () => Promise<void>;
}

const ThemeStyleContext = React.createContext<ThemeStyleContextType | undefined>(undefined);

function getColorLightness(color: string | undefined): number | null {
  if (!color) return null;

  const oklch = color.match(/oklch\(\s*([\d.]+)(%?)/i);
  if (oklch) return Math.min(1, Number(oklch[1]) / (oklch[2] ? 100 : 1));

  const hex = color.match(/^#([\da-f]{3}|[\da-f]{6})$/i)?.[1];
  if (hex) {
    const fullHex = hex.length === 3 ? [...hex].map((part) => part + part).join("") : hex;
    const channels = [0, 2, 4].map((index) => parseInt(fullHex.slice(index, index + 2), 16) / 255);
    return (channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722);
  }

  const rgb = color.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
  if (rgb) {
    const [red, green, blue] = rgb.slice(1).map((part) => Number(part) / 255);
    return red * 0.2126 + green * 0.7152 + blue * 0.0722;
  }

  return null;
}

function getReadableColor(background: string | undefined, preferred: string | undefined): string {
  const backgroundLightness = getColorLightness(background);
  const textLightness = getColorLightness(preferred);
  if (backgroundLightness === null || textLightness === null || Math.abs(backgroundLightness - textLightness) >= 0.48) {
    return preferred || "oklch(0.24 0.015 250)";
  }

  return backgroundLightness > 0.52
    ? "oklch(0.24 0.015 250)"
    : "oklch(0.91 0.012 250)";
}

export function ThemeStyleProvider({
  children,
  staticConfig,
}: {
  children: React.ReactNode;
  staticConfig?: Partial<ThemeConfig>;
}) {
  const [themeConfig, setThemeConfig] = React.useState<ThemeConfig>({
    primaryColor: "oklch(0.505 0.172 142.495)", // Default emerald
    secondaryColor: "oklch(0.96 0.01 240)",
    backgroundColor: "oklch(0.99 0.003 240)",
    cardColor: "oklch(1 0 0)",
    borderColor: "oklch(0.92 0.01 240)",
    textColor: "oklch(0.18 0.012 240)",
    mutedTextColor: "oklch(0.55 0.01 240)",
    radius: "0.625rem",
    borderWidth: "1px",
    fontFamily: "var(--font-sans)",
    shadowPreset: "0 4px 20px -2px rgba(21, 128, 61, 0.05), 0 2px 8px -1px rgba(0, 0, 0, 0.02)",
    transitionSpeed: "300ms",
    sidebarTheme: "light",

    // Decoupled Component Defaults
    btnBg: "oklch(0.505 0.172 142.495)",
    btnText: "oklch(1 0 0)",
    btnRadius: "0.625rem",
    btnFont: "var(--font-sans)",
    btnBorder: "transparent",
    btnBorderWidth: "0px",

    inputBg: "oklch(1 0 0)",
    inputBorder: "oklch(0.92 0.01 240)",
    inputBorderWidth: "1px",
    inputText: "oklch(0.18 0.012 240)",
    inputRadius: "0.625rem",
    inputFont: "var(--font-sans)",

    chkBg: "oklch(0.505 0.172 142.495)",
    chkBorder: "oklch(0.92 0.01 240)",
    chkBorderWidth: "1px",
    chkText: "oklch(0.18 0.012 240)",
    chkRadius: "0.25rem",
    chkFont: "var(--font-sans)",

    // Card
    cardBg: "oklch(1 0 0)",
    cardBorder: "oklch(0.92 0.01 240)",
    cardBorderWidth: "1px",
    cardRadius: "0.625rem",
    cardShadow: "0 4px 20px -2px rgba(21, 128, 61, 0.05), 0 2px 8px -1px rgba(0, 0, 0, 0.02)",

    // Textarea
    textareaBg: "oklch(1 0 0)",
    textareaBorder: "oklch(0.92 0.01 240)",
    textareaBorderWidth: "1px",
    textareaText: "oklch(0.18 0.012 240)",
    textareaRadius: "0.625rem",

    // Label
    labelText: "oklch(0.18 0.012 240)",
    labelFont: "var(--font-sans)",

    // Select
    selectBg: "oklch(1 0 0)",
    selectBorder: "oklch(0.92 0.01 240)",
    selectBorderWidth: "1px",
    selectText: "oklch(0.18 0.012 240)",
    selectRadius: "0.625rem",

    // Radio
    radioBg: "oklch(0.505 0.172 142.495)",
    radioBorder: "oklch(0.92 0.01 240)",
    radioBorderWidth: "1px",
    radioText: "oklch(0.18 0.012 240)",

    // Dialog & Sheet
    dialogBg: "oklch(1 0 0)",
    dialogBorder: "oklch(0.92 0.01 240)",
    dialogBorderWidth: "1px",
    dialogRadius: "0.75rem",

    // Popover & Tooltip & Dropdown Menu
    popBg: "oklch(1 0 0)",
    popBorder: "oklch(0.92 0.01 240)",
    popBorderWidth: "1px",
    popRadius: "0.5rem",

    // Tabs
    tabsBg: "oklch(0.96 0.01 240)",
    tabsActiveBg: "oklch(1 0 0)",
    tabsRadius: "0.5rem",
    tabsBorder: "transparent",
    tabsBorderWidth: "0px",

    // Accordion
    accordionBorder: "oklch(0.92 0.01 240)",
    accordionBorderWidth: "1px",
    accordionText: "oklch(0.18 0.012 240)",

    // Avatar
    avatarRadius: "9999px",
    avatarBorder: "oklch(0.92 0.01 240)",
    avatarBorderWidth: "1px",

    // Badge
    badgeBg: "oklch(0.505 0.172 142.495)",
    badgeText: "oklch(1 0 0)",
    badgeRadius: "9999px",
    badgeBorder: "transparent",
    badgeBorderWidth: "0px",

    // Table
    tableBorder: "oklch(0.92 0.01 240)",
    tableBorderWidth: "1px",
    tableHeaderBg: "oklch(0.98 0.005 240)",

    // Skeleton
    skeletonBg: "oklch(0.92 0.01 240)",

    // Alert
    alertBg: "oklch(0.99 0.003 240)",
    alertBorder: "oklch(0.92 0.01 240)",
    alertBorderWidth: "1px",
    alertText: "oklch(0.18 0.012 240)",

    // Progress
    progressBg: "oklch(0.92 0.01 240)",
    progressIndicator: "oklch(0.505 0.172 142.495)",

    // Calendar
    calBg: "oklch(1 0 0)",
    calBorder: "oklch(0.92 0.01 240)",
    calBorderWidth: "1px",
    calRadius: "0.625rem",

    // Command
    cmdBg: "oklch(1 0 0)",
    cmdBorder: "oklch(0.92 0.01 240)",
    cmdBorderWidth: "1px",
    cmdRadius: "0.625rem",

    // Separator
    sepColor: "oklch(0.92 0.01 240)",
    sepHeight: "1px",

    // Layout components
    pageTitleColor: "oklch(0.18 0.012 240)",
    pageTitleFont: "var(--font-sans)",
    pageHeaderBorder: "oklch(0.92 0.01 240)",
    pageHeaderBorderWidth: "1px",
    sectionHeaderBorder: "oklch(0.92 0.01 240)",
    sectionHeaderBorderWidth: "1px",
    emptyStateBg: "rgba(0, 0, 0, 0.02)",
    emptyStateBorder: "oklch(0.92 0.01 240)",
    emptyStateBorderWidth: "1px",
    emptyStateRadius: "0.75rem",
    loadingStateColor: "oklch(0.505 0.172 142.495)",
    errorStateBg: "rgba(225, 29, 72, 0.05)",
    errorStateBorder: "rgba(225, 29, 72, 0.2)",
    errorStateBorderWidth: "1px",
    errorStateRadius: "0.75rem",
    statusBadgeRadius: "9999px",
    toolbarBg: "oklch(1 0 0)",
    toolbarBorder: "oklch(0.92 0.01 240)",
    toolbarBorderWidth: "1px",
    toolbarRadius: "0.75rem",
  });

  const { resolvedTheme } = useTheme();
  const [isLoading, setIsLoading] = React.useState(true);
  const [syncStatus, setSyncStatus] = React.useState<"idle" | "saving" | "saved" | "error">("idle");
  const debounceTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);
  const pendingConfigRef = React.useRef<Partial<ThemeConfig>>({});
  const [savedThemes, setSavedThemes] = React.useState<SavedTheme[]>([]);

  const mapThemeRecordToConfig = (record: any): ThemeConfig => {
    if (!record) return DEFAULT_THEME;
    const recordConfig = typeof record.config === 'string' ? JSON.parse(record.config) : record.config;
    return {
      primaryColor: record.primaryColor,
      radius: record.radius,
      borderWidth: record.borderWidth,
      fontFamily: record.fontFamily,
      shadowPreset: record.shadowPreset,
      transitionSpeed: record.transitionSpeed,
      ...recordConfig
    };
  };

  // Load saved themes from localStorage (1st priority) or DB (2nd priority) on client-side mount
  React.useEffect(() => {
    const fetchThemes = async () => {
      if (typeof window !== "undefined") {
        const stored = localStorage.getItem("cms-saved-themes");
        if (stored) {
          try {
            setSavedThemes(JSON.parse(stored));
            return;
          } catch (e) {
            console.error("Failed to parse saved themes from localStorage:", e);
          }
        }
      }

      try {
        await apiFetch("/api/auth/profile");
        const response = await apiFetch("/api/themes");
        let items = [];
        if (response && Array.isArray(response)) {
          items = response;
        } else if (response && response.items) {
          items = response.items;
        }
        const themes = items.map((item: any) => ({
          id: item.id,
          name: item.name,
          config: mapThemeRecordToConfig(item),
          createdAt: item.createdAt,
        }));
        setSavedThemes(themes);

        if (typeof window !== "undefined") {
          localStorage.setItem("cms-saved-themes", JSON.stringify(themes));
        }
      } catch (e) {
        console.error("Failed to load saved theme presets from DB:", e);
      }
    };
    fetchThemes();
  }, []);

  const saveCustomTheme = async (name: string): Promise<boolean> => {
    if (savedThemes.length >= 4) {
      toast.error(`Limit is 4, now ${savedThemes.length} is used. Please delete one first.`);
      return false;
    }

    const tempId = Math.random().toString(36).substring(2, 9);
    const newPreset: SavedTheme = {
      id: tempId,
      name: name.trim() || `Custom Theme ${savedThemes.length + 1}`,
      config: themeConfig,
      createdAt: new Date().toISOString(),
    };

    const updatedLocalStorageList = [...savedThemes, newPreset];
    if (typeof window !== "undefined") {
      localStorage.setItem("cms-saved-themes", JSON.stringify(updatedLocalStorageList));
    }
    setSavedThemes(updatedLocalStorageList);

    try {
      const payload = {
        name: newPreset.name,
        primaryColor: themeConfig.primaryColor,
        radius: themeConfig.radius,
        borderWidth: themeConfig.borderWidth,
        fontFamily: themeConfig.fontFamily,
        shadowPreset: themeConfig.shadowPreset,
        transitionSpeed: themeConfig.transitionSpeed,
        config: themeConfig,
      };

      const response = await apiFetch("/api/themes", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      if (response && response.id) {
        setSavedThemes((prev) =>
          prev.map((t) => (t.id === tempId ? { ...t, id: response.id } : t))
        );
        if (typeof window !== "undefined") {
          const syncedList = updatedLocalStorageList.map((t) =>
            t.id === tempId ? { ...t, id: response.id } : t
          );
          localStorage.setItem("cms-saved-themes", JSON.stringify(syncedList));
        }
        toast.success(`Custom theme "${response.name}" saved successfully to database!`);
        return true;
      }
    } catch (e: any) {
      console.warn("DB preset sync failed (fallback to localStorage):", e.message);
      toast.warning(`Custom theme saved locally (DB sync failed).`);
      return true;
    }
    return false;
  };

  const deleteCustomTheme = async (id: string) => {
    const updated = savedThemes.filter((t) => t.id !== id);
    setSavedThemes(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("cms-saved-themes", JSON.stringify(updated));
    }
    toast.success("Theme preset deleted.");

    try {
      await apiFetch(`/api/themes/${id}`, {
        method: "DELETE",
      });
    } catch (e) {
      console.warn("DB preset deletion failed:", e);
    }
  };

  const revertToDefaultTheme = async () => {
    updateThemeConfig(DEFAULT_THEME);
    toast.success("Reverted back to default design successfully!");
  };

  // Load from localStorage (1st priority) or DB (2nd priority) on mount
  React.useEffect(() => {
    const loadTheme = async () => {
      setIsLoading(true);

      if (typeof window !== "undefined") {
        const cached = localStorage.getItem("active_theme_config");
        if (cached) {
          try {
            const parsed = JSON.parse(cached);
            setThemeConfig(parsed);
            applyTheme(parsed, resolvedTheme);
            setSyncStatus("saved");
            setIsLoading(false);
            return;
          } catch (e) {
            console.error("Failed to parse cached active theme config:", e);
          }
        }
      }

      try {
        const theme = await apiFetch("/api/themes/published");
        if (theme) {
          const parsed = mapThemeRecordToConfig(theme);
          setThemeConfig(parsed);
          applyTheme(parsed, resolvedTheme);
          setSyncStatus("saved");

          if (typeof window !== "undefined") {
            localStorage.setItem("active_theme_config", JSON.stringify(parsed));
          }
        } else {
          setThemeConfig(DEFAULT_THEME);
          applyTheme(DEFAULT_THEME, resolvedTheme);
          setSyncStatus("saved");
        }
      } catch (err) {
        console.error("Failed to load theme from DB fallback:", err);
        setThemeConfig(DEFAULT_THEME);
        applyTheme(DEFAULT_THEME, resolvedTheme);
        setSyncStatus("error");
      } finally {
        setIsLoading(false);
      }
    };
    loadTheme();
  }, []);

  // Update theme properties when theme toggles
  React.useEffect(() => {
    if (!isLoading) {
      applyTheme(themeConfig, resolvedTheme);
    }
  }, [resolvedTheme, themeConfig, isLoading]);

  const applyTheme = (config: ThemeConfig, currentTheme?: string) => {
    if (typeof document === "undefined") return;

    const previewTextColor = getReadableColor(config.cardColor || config.backgroundColor, config.textColor);
    const previewInputTextColor = getReadableColor(config.inputBg || config.cardColor, config.inputText || config.textColor);
    const previewLabelColor = getReadableColor(config.cardColor || config.backgroundColor, config.labelText || config.textColor);
    const previewTitleColor = getReadableColor(config.cardColor || config.backgroundColor, config.pageTitleColor || config.textColor);

    let styleEl = document.getElementById("dynamic-preview-canvas-styles") as HTMLStyleElement;
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = "dynamic-preview-canvas-styles";
      document.head.appendChild(styleEl);
    }

    styleEl.innerHTML = `
      /* Scoped dynamic styling for visual page builder preview */
      .theme-preview-canvas {
        --primary: ${config.primaryColor} !important;
        --ring: ${config.primaryColor} !important;
        --radius: ${config.radius} !important;
        --border-width: ${config.borderWidth} !important;
        --font-sans: ${config.fontFamily} !important;
        --shadow-premium-val: ${config.shadowPreset} !important;
        --transition-speed: ${config.transitionSpeed} !important;

        --secondary: ${config.secondaryColor} !important;
        --background: ${config.backgroundColor} !important;
        --card: ${config.cardColor} !important;
        --popover: ${config.cardColor} !important;
        --border: ${config.borderColor} !important;
        --input: ${config.borderColor} !important;
        --foreground: ${previewTextColor} !important;
        --popover-foreground: ${previewTextColor} !important;
        --card-foreground: ${previewTextColor} !important;
        --muted-foreground: ${config.mutedTextColor} !important;
        --page-title-color: ${previewTitleColor} !important;

        --btn-bg: ${config.btnBg} !important;
        --btn-text: ${config.btnText} !important;
        --btn-border: ${config.btnBorder} !important;
        --btn-radius: ${config.btnRadius || config.radius} !important;

        --input-bg: ${config.inputBg} !important;
        --input-border: ${config.inputBorder || config.borderColor} !important;
        --input-text: ${previewInputTextColor} !important;
        --input-radius: ${config.inputRadius || config.radius} !important;

        --chk-bg: ${config.chkBg} !important;
        --chk-border: ${config.chkBorder} !important;
        --chk-text: ${config.chkText} !important;
        --chk-radius: ${config.chkRadius || config.radius} !important;

        --card-bg: ${config.cardBg} !important;
        --label-text: ${previewLabelColor} !important;
        --card-border: ${config.cardBorder} !important;
        --card-shadow: ${config.cardShadow} !important;
        --card-radius: ${config.cardRadius || config.radius} !important;
        --card-border-width: ${config.cardBorderWidth || config.borderWidth} !important;
      }

      /* Nested overrides for child base elements */
      .theme-preview-canvas button,
      .theme-preview-canvas [data-slot="button"],
      .theme-preview-canvas .bg-primary {
        background-color: ${config.btnBg} !important;
        color: ${config.btnText} !important;
        border-color: ${config.btnBorder} !important;
        border-radius: ${config.btnRadius || config.radius} !important;
        border-width: ${config.btnBorderWidth || config.borderWidth} !important;
        font-family: ${config.btnFont || config.fontFamily} !important;
      }

      .theme-preview-canvas input,
      .theme-preview-canvas [data-slot="input"],
      .theme-preview-canvas textarea,
      .theme-preview-canvas select,
      .theme-preview-canvas [data-slot="select-trigger"] {
        background-color: ${config.inputBg} !important;
        color: ${config.inputText || config.textColor} !important;
        border-color: ${config.inputBorder || config.borderColor} !important;
        border-radius: ${config.inputRadius || config.radius} !important;
        border-width: ${config.inputBorderWidth || config.borderWidth} !important;
        font-family: ${config.inputFont || config.fontFamily} !important;
      }

      .theme-preview-canvas [data-slot="card"],
      .theme-preview-canvas .bg-card {
        background-color: ${config.cardBg} !important;
        border-color: ${config.cardBorder} !important;
        box-shadow: ${config.cardShadow} !important;
        border-radius: ${config.cardRadius || config.radius} !important;
        border-width: ${config.cardBorderWidth || config.borderWidth} !important;
      }
    `;
  };

  const updateThemeConfig = (newConfig: Partial<ThemeConfig>) => {
    setThemeConfig((prev) => {
      const updated = { ...prev, ...newConfig };
      applyTheme(updated, resolvedTheme);

      if (typeof window !== "undefined") {
        localStorage.setItem("active_theme_config", JSON.stringify(updated));
      }

      setSyncStatus("saving");
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }

      pendingConfigRef.current = { ...pendingConfigRef.current, ...newConfig };

      debounceTimeoutRef.current = setTimeout(async () => {
        try {
          await apiFetch("/api/auth/profile");
          const payload = {
            name: "Active System Theme",
            primaryColor: updated.primaryColor,
            radius: updated.radius,
            borderWidth: updated.borderWidth,
            fontFamily: updated.fontFamily,
            shadowPreset: updated.shadowPreset,
            transitionSpeed: updated.transitionSpeed,
            config: updated,
          };
          await apiFetch("/api/themes/active", {
            method: "POST",
            body: JSON.stringify(payload),
          });
          setSyncStatus("saved");
          pendingConfigRef.current = {};
        } catch (err) {
          console.error("Failed to save theme to DB fallback:", err);
          setSyncStatus("error");
        }
      }, 1000);

      return updated;
    });
  };

  return (
    <ThemeStyleContext.Provider
      value={{
        themeConfig,
        updateThemeConfig,
        isLoading,
        syncStatus,
        savedThemes,
        saveCustomTheme,
        deleteCustomTheme,
        revertToDefaultTheme,
      }}
    >
      {children}
    </ThemeStyleContext.Provider>
  );
}

export function useThemeStyle() {
  const context = React.useContext(ThemeStyleContext);
  if (!context) {
    throw new Error("useThemeStyle must be used within a ThemeStyleProvider");
  }
  return context;
}

