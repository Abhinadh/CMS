"use client";

import * as React from "react";
import { PageHeader, CardContainer } from "@/components/cms/layout-components";
import {
  TextInput,
  PasswordInput,
  Select,
  MultiSelect,
  CheckboxGroup,
  CustomRadioGroup,
  Toggle,
  DatePicker,
  FileUpload,
  RichText
} from "@/components/cms/form-components";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { useThemeStyle, THEME_PRESETS, RADIUS_PRESETS, BORDER_WIDTH_PRESETS, FONT_PRESETS, SHADOW_PRESETS, TRANSITION_PRESETS } from "@/components/theme-style-provider";
import { cn } from "@/lib/utils";
import { Database, Cloud, CloudOff, RefreshCw, Check, Loader2 } from "lucide-react";

const CMS_NAME = process.env.NEXT_PUBLIC_CMS_NAME || "Core CMS";

export default function SystemSettingsPage() {
  const {
    themeConfig,
    updateThemeConfig,
    isLoading: isThemeLoading,
    syncStatus,
    savedThemes,
    saveCustomTheme,
    deleteCustomTheme,
    revertToDefaultTheme,
  } = useThemeStyle();

  // Form States
  const [siteName, setSiteName] = React.useState(CMS_NAME);
  const [siteUrl, setSiteUrl] = React.useState("http://localhost:3000");
  const [accessType, setAccessType] = React.useState("private");
  const [features, setFeatures] = React.useState<string[]>(["cdn", "auth"]);
  const [languages, setLanguages] = React.useState<string[]>(["en", "es"]);
  const [publishDate, setPublishDate] = React.useState<Date | undefined>(new Date("2026-07-14"));
  const [enableCache, setEnableCache] = React.useState(true);
  const [enableBackups, setEnableBackups] = React.useState(false);
  const [metaDescription, setMetaDescription] = React.useState("Enterprise relational CMS database backend settings.");
  const [password, setPassword] = React.useState("");
  const [sessionTimeout, setSessionTimeout] = React.useState("1440");
  const [customThemeName, setCustomThemeName] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchSettings = async () => {
      setIsLoading(true);
      try {
        const configs = await apiFetch("/api/system-configs");
        if (Array.isArray(configs)) {
          const findVal = (key: string) => configs.find((c: any) => c.key === key)?.value;
          
          const sName = findVal("site_name");
          if (sName) setSiteName(sName);

          const sUrl = findVal("site_url");
          if (sUrl) setSiteUrl(sUrl);

          const aType = findVal("access_type");
          if (aType) setAccessType(aType);

          const pDate = findVal("publish_date");
          if (pDate) setPublishDate(new Date(pDate));

          const mDesc = findVal("meta_description");
          if (mDesc) setMetaDescription(mDesc);

          const sTimeout = findVal("session_timeout_minutes");
          if (sTimeout) setSessionTimeout(sTimeout);
        }
      } catch (err: any) {
        console.error("Failed to load settings:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const keysToSave = [
        { key: "site_name", value: siteName, description: "Global application title name" },
        { key: "site_url", value: siteUrl, description: "Root target routing address" },
        { key: "access_type", value: accessType, description: "Global accessibility policies" },
        { key: "publish_date", value: publishDate ? publishDate.toISOString() : "", description: "Scheduled deployment sweep" },
        { key: "meta_description", value: metaDescription, description: "Default search engine snippet text content" },
        { key: "session_timeout_minutes", value: sessionTimeout, description: "Session timeout duration" }
      ];

      for (const item of keysToSave) {
        await apiFetch("/api/system-configs", {
          method: "POST",
          body: JSON.stringify(item),
        });
      }

      toast.success("Settings saved successfully!", {
        description: "Global configurations synchronized to the database.",
      });
    } catch (err: any) {
      toast.error(err.message || "Failed to save settings.");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings & Configuration"
        description="Configure your enterprise design tokens, form widgets, and security parameters."
        actions={
          <Button onClick={handleSave} className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl shadow-sm cursor-pointer">
            Save Configuration
          </Button>
        }
      />

      <Tabs defaultValue="general" className="w-full">
        <TabsList className="bg-muted p-1 rounded-xl">
          <TabsTrigger value="general" className="rounded-lg text-xs cursor-pointer">General Settings</TabsTrigger>
          <TabsTrigger value="inputs" className="rounded-lg text-xs cursor-pointer">Form Widgets Demo</TabsTrigger>
          <TabsTrigger value="design" className="rounded-lg text-xs cursor-pointer">Design System Settings</TabsTrigger>
          <TabsTrigger value="security" className="rounded-lg text-xs cursor-pointer">Security & Access</TabsTrigger>
        </TabsList>

        {/* Tab 1: General configuration */}
        <TabsContent value="general" className="space-y-6 mt-4 animate-fade-in">
          <CardContainer>
            <form onSubmit={handleSave} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <TextInput
                  label="Portal Site Name"
                  value={siteName}
                  onChange={(e) => setSiteName(e.target.value)}
                  description="Name of the root node portal"
                />

                <TextInput
                  label="Staging Domain URL"
                  value={siteUrl}
                  onChange={(e) => setSiteUrl(e.target.value)}
                  description="Root target routing address"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Select
                  label="Access Model"
                  options={[
                    { value: "public", label: "Public Access (SEO enabled)" },
                    { value: "private", label: "Private Enterprise Portal" },
                    { value: "hybrid", label: "Hybrid Subdomains" }
                  ]}
                  value={accessType}
                  onValueChange={(val) => setAccessType(val || "private")}
                  description="Global accessibility policies"
                />

                <DatePicker
                  label="Target Release Date"
                  value={publishDate}
                  onChange={setPublishDate}
                  description="Scheduled deployment sweep"
                />
              </div>

              <RichText
                label="Global Metadata Description"
                value={metaDescription}
                onChange={setMetaDescription}
                description="Default search engine snippet text content"
              />

              <div className="flex justify-end pt-4 border-t border-border">
                <Button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl shadow-sm cursor-pointer">
                  Save Changes
                </Button>
              </div>
            </form>
          </CardContainer>
        </TabsContent>

        {/* Tab 2: Inputs show-case */}
        <TabsContent value="inputs" className="space-y-6 mt-4 animate-fade-in">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <CardContainer>
                <div className="space-y-6">
                  <h3 className="text-sm font-semibold text-foreground border-b border-border pb-2 uppercase tracking-wider">Toggle & Choice Group Controls</h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Toggle
                      label="Asset Cache Control"
                      description="Invalidate cloud edge cache nodes on updates."
                      checked={enableCache}
                      onChange={setEnableCache}
                    />

                    <Toggle
                      label="Nightly DB Backups"
                      description="Dump and encrypt core CMS records."
                      checked={enableBackups}
                      onChange={setEnableBackups}
                    />
                  </div>

                  <MultiSelect
                    label="Active Languages"
                    placeholder="Choose language flags..."
                    options={[
                      { value: "en", label: "English (US)" },
                      { value: "es", label: "Spanish (ES)" },
                      { value: "fr", label: "French (FR)" },
                      { value: "de", label: "German (DE)" },
                      { value: "zh", label: "Chinese (ZH)" }
                    ]}
                    value={languages}
                    onChange={setLanguages}
                    description="Permitted translation tables"
                  />

                  <CheckboxGroup
                    label="Core Modules Enabled"
                    description="Choose components to mount on app layouts."
                    options={[
                      { value: "cdn", label: "Fastly CDN Invalidation Edge", description: "Instantly clear cached pages" },
                      { value: "auth", label: "MFA Token Identity Security", description: "Multi-factor codes protection" },
                      { value: "audit", label: "Full Logging Audit Trail", description: "Track every editor page change" }
                    ]}
                    value={features}
                    onChange={setFeatures}
                  />
                </div>
              </CardContainer>
            </div>

            <div className="col-span-1 space-y-6">
              <CardContainer>
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-foreground border-b border-border pb-2 uppercase tracking-wider">File Upload</h3>
                  <FileUpload
                    label="Portal Logo Asset"
                    description="Upload high-res PNG logo. Max size 2MB."
                  />
                </div>
              </CardContainer>

              <CardContainer>
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-foreground border-b border-border pb-2 uppercase tracking-wider">Radio Configuration</h3>
                  <CustomRadioGroup
                    label="Compilation Speed"
                    options={[
                      { value: "turbo", label: "Turbopack Bundler (Instant)" },
                      { value: "webpack", label: "Webpack Bundler (Standard)" },
                      { value: "vite", label: "Vite Compiler (Fast)" }
                    ]}
                    value="turbo"
                    onChange={(v) => toast.info(`Compiler set to ${v}`)}
                  />
                </div>
              </CardContainer>
            </div>
          </div>
        </TabsContent>

        {/* Tab 3: Security */}
        <TabsContent value="security" className="space-y-6 mt-4 animate-fade-in">
          <CardContainer>
            <div className="max-w-md space-y-4">
              <h3 className="text-sm font-semibold text-foreground border-b border-border pb-2 uppercase tracking-wider">Access Credentials</h3>
              
              <TextInput
                label="Session Timeout (Minutes)"
                value={sessionTimeout}
                onChange={(e) => setSessionTimeout(e.target.value)}
                description="Token expiry limit configuration"
              />

              <TextInput
                label="Admin Client Key"
                value="client-id-enterprise-cms-prod-983"
                disabled
                description="Unique identifier for REST web requests API"
              />

              <PasswordInput
                label="Change System Secret"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                description="Secure password requires at least 8 digits, uppercase and number"
              />

              <Button onClick={() => toast.success("Access credentials updated.")} className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl shadow-sm cursor-pointer">
                Apply Credentials
              </Button>
            </div>
          </CardContainer>
        </TabsContent>

        {/* Tab 4: Design System Settings */}
        <TabsContent value="design" className="space-y-6 mt-4 animate-fade-in">
          {isThemeLoading ? (
            <div className="space-y-6">
              <div className="h-16 w-full rounded-2xl bg-muted/30 animate-pulse border border-border/40" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="h-72 rounded-2xl bg-muted/20 animate-pulse border border-border/40" />
                <div className="h-72 rounded-2xl bg-muted/20 animate-pulse border border-border/40" />
              </div>
            </div>
          ) : (
            <>
              {/* DB & Sync Status Box */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 border border-border/80 rounded-2xl bg-card shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
                    <Database className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-foreground flex items-center gap-2">
                      <span>UI Configuration Database</span>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-semibold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                        ACTIVE DB
                      </span>
                    </h4>
                    <p className="text-[10px] text-muted-foreground">Connected to database: <code className="text-[9px] font-mono bg-muted/80 px-1 py-0.5 rounded text-foreground">cms_db</code>, table: <code className="text-[9px] font-mono bg-muted/80 px-1 py-0.5 rounded text-foreground">ui_themes</code></p>
                  </div>
                </div>

                {/* Sync State Indicators */}
                <div className="flex items-center gap-3 self-start sm:self-center bg-muted/40 px-3 py-1.5 rounded-xl border border-border/50">
                  {syncStatus === "saving" && (
                    <div className="flex items-center gap-2 text-[10px] font-semibold text-amber-500">
                      <RefreshCw className="h-3 w-3 animate-spin" />
                      <span>Syncing styles to database...</span>
                    </div>
                  )}
                  {syncStatus === "saved" && (
                    <div className="flex items-center gap-2 text-[10px] font-semibold text-emerald-500">
                      <Check className="h-3 w-3 text-emerald-500" />
                      <span>All styles saved to database</span>
                    </div>
                  )}
                  {syncStatus === "error" && (
                    <div className="flex items-center gap-2 text-[10px] font-semibold text-rose-500">
                      <CloudOff className="h-3 w-3 text-rose-500 animate-pulse" />
                      <span>Sync failed. Retrying...</span>
                    </div>
                  )}
                  {syncStatus === "idle" && (
                    <div className="flex items-center gap-2 text-[10px] font-semibold text-muted-foreground">
                      <Cloud className="h-3 w-3" />
                      <span>Styles in sync</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Custom Theme Presets Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                {/* Save Current Theme Preset Card */}
                <CardContainer>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-border/50 pb-2">
                      <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">Save Custom Preset</h3>
                      <span className={cn(
                        "inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-semibold border transition-all",
                        savedThemes.length >= 4 
                          ? "bg-rose-500/10 text-rose-600 border-rose-500/20" 
                          : "bg-primary/10 text-primary border-primary/20"
                      )}>
                        {savedThemes.length} / 4 Presets Saved
                      </span>
                    </div>
                    <p className="text-[10px] text-muted-foreground">
                      Save your current styling choices (colors, border radius, shadows) as a reusable custom preset.
                    </p>
                    
                    <div className="flex gap-2 pt-2">
                      <input
                        type="text"
                        placeholder="Preset Name (e.g. Violet Neon)"
                        value={customThemeName}
                        onChange={(e) => setCustomThemeName(e.target.value)}
                        className="flex-1 h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
                      />
                      <Button
                        type="button"
                        onClick={async () => {
                          if (!customThemeName.trim()) {
                            toast.error("Please enter a name for your custom theme!");
                            return;
                          }
                          const success = await saveCustomTheme(customThemeName);
                          if (success) {
                            setCustomThemeName("");
                          }
                        }}
                        className="bg-primary text-primary-foreground hover:bg-primary/95 rounded-xl shadow-sm shrink-0 px-4 text-xs font-semibold cursor-pointer"
                      >
                        Save Preset
                      </Button>
                    </div>
                  </div>
                </CardContainer>

                {/* Manage Presets & Revert Card */}
                <CardContainer className="flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-border/50 pb-2">
                      <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">Manage Custom Themes</h3>
                      <button
                        type="button"
                        onClick={revertToDefaultTheme}
                        className="inline-flex items-center gap-1 text-xs font-bold text-rose-500 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <RefreshCw className="h-3 w-3" />
                        Revert to Default
                      </button>
                    </div>

                    {savedThemes.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-6 text-center border border-dashed border-border/60 rounded-xl bg-muted/10">
                        <p className="text-xs font-semibold text-muted-foreground">No custom presets saved yet</p>
                      </div>
                    ) : (
                      <div className="space-y-2 pt-1 max-h-[160px] overflow-y-auto pr-1">
                        {savedThemes.map((preset) => (
                          <div 
                            key={preset.id}
                            className="flex items-center justify-between p-2 rounded-xl border border-border/80 bg-background/50 hover:bg-muted/10 transition-all"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span 
                                className="h-4 w-4 rounded-full border border-black/10 shrink-0" 
                                style={{ backgroundColor: preset.config.primaryColor }}
                              />
                              <span className="text-xs font-bold text-foreground truncate">{preset.name}</span>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => {
                                  updateThemeConfig(preset.config);
                                  toast.success(`Applied custom theme "${preset.name}"!`);
                                }}
                                className="h-7 bg-muted text-foreground hover:bg-muted/80 rounded-lg text-[10px] px-2.5 font-bold cursor-pointer"
                              >
                                Apply
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={() => deleteCustomTheme(preset.id)}
                                className="h-7 text-rose-500 hover:text-rose-600 rounded-lg text-[10px] px-2 font-bold cursor-pointer"
                              >
                                Delete
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContainer>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                {/* Color Accent Scheme Picker */}
                <CardContainer>
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold text-foreground uppercase tracking-wider border-b border-border/50 pb-2">Global Color Accent Scheme</h3>
                    <p className="text-[10px] text-muted-foreground">Select a curated theme color palette. This updates buttons, links, active rings, charts, and brand accents globally.</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2">
                      {THEME_PRESETS.map((preset) => {
                        const isSelected = themeConfig.primaryColor === preset.value;
                        return (
                          <button
                            key={preset.name}
                            type="button"
                            onClick={() => {
                              updateThemeConfig({ primaryColor: preset.value });
                              toast.success(`Applied ${preset.name} color accent scheme!`);
                            }}
                            className={cn(
                              "flex flex-col items-center gap-2 p-3 rounded-xl border text-[11px] font-semibold cursor-pointer transition-all hover:bg-muted/30 hover:scale-[1.02]",
                              isSelected
                                ? "border-primary bg-primary/5 text-foreground"
                                : "border-border text-muted-foreground bg-transparent"
                            )}
                          >
                            <span
                              className="h-6 w-6 rounded-full shadow-inner border border-black/10 shrink-0"
                              style={{ backgroundColor: preset.preview }}
                            />
                            <span className="truncate w-full text-center">{preset.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </CardContainer>

                {/* Layout Corner Radius Picker */}
                <CardContainer>
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold text-foreground uppercase tracking-wider border-b border-border/50 pb-2">Layout Corner Radius</h3>
                    <p className="text-[10px] text-muted-foreground">Adjust the border radius of cards, layout containers, forms, overlays, buttons, and alert components globally.</p>
                    <div className="flex flex-col gap-2 pt-2">
                      {RADIUS_PRESETS.map((preset) => {
                        const isSelected = themeConfig.radius === preset.value;
                        return (
                          <button
                            key={preset.name}
                            type="button"
                            onClick={() => {
                              updateThemeConfig({ radius: preset.value });
                              toast.success(`Applied ${preset.name} border radius!`);
                            }}
                            className={cn(
                              "w-full flex items-center justify-between px-4 py-3 rounded-xl border text-[11px] font-semibold cursor-pointer transition-all hover:bg-muted/30",
                              isSelected
                                ? "border-primary bg-primary/5 text-foreground font-bold"
                                : "border-border text-muted-foreground bg-transparent"
                            )}
                          >
                            <span>{preset.name}</span>
                            <div
                              className="h-5 w-10 border border-muted-foreground/30 bg-muted/40"
                              style={{ borderRadius: preset.value }}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </CardContainer>

                {/* Border Width & Spacing Settings */}
                <CardContainer>
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold text-foreground uppercase tracking-wider border-b border-border/50 pb-2">Border & Font Token Scales</h3>
                    <p className="text-[10px] text-muted-foreground">Control global border thickness and base typography font family definitions.</p>

                    <div className="space-y-3 pt-2">
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-bold text-muted-foreground uppercase">Global Border Width</label>
                        <select
                          value={themeConfig.borderWidth}
                          onChange={(e) => {
                            updateThemeConfig({ borderWidth: e.target.value });
                            toast.success("Global border width updated!");
                          }}
                          className="w-full h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                        >
                          {BORDER_WIDTH_PRESETS.map((p) => (
                            <option key={p.value} value={p.value} className="bg-background text-foreground">{p.name}</option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[11px] font-bold text-muted-foreground uppercase">Global Typography Family</label>
                        <select
                          value={themeConfig.fontFamily}
                          onChange={(e) => {
                            updateThemeConfig({ fontFamily: e.target.value });
                            toast.success("Typography font family updated!");
                          }}
                          className="w-full h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                        >
                          {FONT_PRESETS.map((p) => (
                            <option key={p.value} value={p.value} className="bg-background text-foreground">{p.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                </CardContainer>

                {/* Shadows & Transitions Settings */}
                <CardContainer>
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold text-foreground uppercase tracking-wider border-b border-border/50 pb-2">Atmosphere Presets</h3>
                    <p className="text-[10px] text-muted-foreground">Configure dynamic transitions and standard shadow presets for container layout interfaces.</p>

                    <div className="space-y-3 pt-2">
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-bold text-muted-foreground uppercase">Layout Drop Shadows</label>
                        <select
                          value={themeConfig.shadowPreset}
                          onChange={(e) => {
                            updateThemeConfig({ shadowPreset: e.target.value });
                            toast.success("Shadow preset updated!");
                          }}
                          className="w-full h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                        >
                          {SHADOW_PRESETS.map((p) => (
                            <option key={p.value} value={p.value} className="bg-background text-foreground">{p.name}</option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[11px] font-bold text-muted-foreground uppercase">Micro-Transition Speeds</label>
                        <select
                          value={themeConfig.transitionSpeed}
                          onChange={(e) => {
                            updateThemeConfig({ transitionSpeed: e.target.value });
                            toast.success("Transition speed preset updated!");
                          }}
                          className="w-full h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                        >
                          {TRANSITION_PRESETS.map((p) => (
                            <option key={p.value} value={p.value} className="bg-background text-foreground">{p.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                </CardContainer>
              </div>
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
