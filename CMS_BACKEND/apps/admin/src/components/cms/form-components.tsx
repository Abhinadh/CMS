"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { 
  Select as ShadcnSelect, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Eye, 
  EyeOff, 
  CalendarIcon, 
  Upload, 
  FileText, 
  X,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Link2,
  Code
} from "lucide-react";
import { formatDate } from "@/lib/utils";

/**
 * TextInput component
 */
interface TextInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  description?: string;
  error?: string;
}

export const TextInput = React.forwardRef<HTMLInputElement, TextInputProps>(
  ({ className, label, description, error, type = "text", ...props }, ref) => {
    return (
      <div className="space-y-1.5 w-full">
        {label && <Label className="text-sm font-medium text-foreground">{label}</Label>}
        <Input
          type={type}
          className={cn(
            "w-full bg-background border-border focus-visible:ring-primary",
            error && "border-destructive focus-visible:ring-destructive",
            className
          )}
          ref={ref}
          {...props}
        />
        {error && <p className="text-xs text-destructive font-medium">{error}</p>}
        {description && !error && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </div>
    );
  }
);
TextInput.displayName = "TextInput";

/**
 * PasswordInput component with visibility toggle
 */
export const PasswordInput = React.forwardRef<HTMLInputElement, TextInputProps>(
  ({ className, label, description, error, ...props }, ref) => {
    const [showPassword, setShowPassword] = React.useState(false);

    return (
      <div className="space-y-1.5 w-full">
        {label && <Label className="text-sm font-medium text-foreground">{label}</Label>}
        <div className="relative">
          <Input
            type={showPassword ? "text" : "password"}
            className={cn(
              "w-full pr-10 bg-background border-border focus-visible:ring-primary",
              error && "border-destructive focus-visible:ring-destructive",
              className
            )}
            ref={ref}
            {...props}
          />
          <button
            type="button"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {error && <p className="text-xs text-destructive font-medium">{error}</p>}
        {description && !error && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </div>
    );
  }
);
PasswordInput.displayName = "PasswordInput";

/**
 * Select component
 */
interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends Omit<React.ComponentPropsWithoutRef<typeof ShadcnSelect>, "value" | "onValueChange"> {
  label?: string;
  placeholder?: string;
  description?: string;
  error?: string;
  options: SelectOption[];
  className?: string;
  value?: string;
  onValueChange?: (value: string) => void;
}

export function Select({
  label,
  placeholder = "Select an option",
  description,
  error,
  options,
  className,
  onValueChange,
  value,
  defaultValue,
  ...props
}: SelectProps) {
  return (
    <div className="space-y-1.5 w-full">
      {label && <Label className="text-sm font-medium text-foreground">{label}</Label>}
      <div className={className}>
        <ShadcnSelect
          value={value}
          defaultValue={defaultValue}
          onValueChange={onValueChange as any}
          {...props}
        >
          <SelectTrigger className={cn("w-full bg-background border-border", error && "border-destructive")}>
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent className="bg-popover border-border">
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value} className="focus:bg-accent focus:text-accent-foreground">
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </ShadcnSelect>
      </div>
      {error && <p className="text-xs text-destructive font-medium">{error}</p>}
      {description && !error && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}
    </div>
  );
}

/**
 * MultiSelect component
 */
interface MultiSelectProps {
  label?: string;
  placeholder?: string;
  description?: string;
  error?: string;
  options: SelectOption[];
  value: string[];
  onChange: (value: string[]) => void;
  className?: string;
}

export function MultiSelect({
  label,
  placeholder = "Select options...",
  description,
  error,
  options,
  value = [],
  onChange,
  className,
}: MultiSelectProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  const toggleOption = (optValue: string) => {
    if (value.includes(optValue)) {
      onChange(value.filter((v) => v !== optValue));
    } else {
      onChange([...value, optValue]);
    }
  };

  const removeOption = (e: React.MouseEvent, optValue: string) => {
    e.stopPropagation();
    onChange(value.filter((v) => v !== optValue));
  };

  return (
    <div className="space-y-1.5 w-full">
      {label && <Label className="text-sm font-medium text-foreground">{label}</Label>}
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger
          className={cn(
            "inline-flex items-center justify-between rounded-xl text-sm font-normal border border-border bg-background hover:bg-background hover:text-foreground text-left w-full h-auto min-h-10 px-3 py-2 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
            error && "border-destructive",
            className
          )}
        >
            {value.length === 0 ? (
              <span className="text-muted-foreground">{placeholder}</span>
            ) : (
              <div className="flex flex-wrap gap-1.5 max-w-[90%]">
                {value.map((v) => {
                  const opt = options.find((o) => o.value === v);
                  return (
                    <Badge
                      key={v}
                      variant="secondary"
                      className="gap-1 bg-accent/40 text-foreground border-accent-foreground/10 pr-1 py-0.5"
                    >
                      {opt ? opt.label : v}
                      <span
                        onClick={(e) => removeOption(e, v)}
                        className="rounded-full hover:bg-destructive/20 hover:text-destructive p-0.5 cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </span>
                    </Badge>
                  );
                })}
              </div>
            )}
            <span className="text-muted-foreground text-xs ml-auto">▼</span>
        </PopoverTrigger>
        <PopoverContent className="w-[300px] p-2 bg-popover border-border shadow-md" align="start">
          <div className="space-y-1 max-h-60 overflow-y-auto">
            {options.map((option) => {
              const selected = value.includes(option.value);
              return (
                <div
                  key={option.value}
                  onClick={() => toggleOption(option.value)}
                  className={cn(
                    "flex items-center gap-2 px-2.5 py-1.5 rounded-md text-sm cursor-pointer hover:bg-accent hover:text-accent-foreground transition-colors",
                    selected && "bg-accent/40 text-accent-foreground font-medium"
                  )}
                >
                  <Checkbox checked={selected} className="border-border pointer-events-none" />
                  <span>{option.label}</span>
                </div>
              );
            })}
          </div>
        </PopoverContent>
      </Popover>
      {error && <p className="text-xs text-destructive font-medium">{error}</p>}
      {description && !error && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}
    </div>
  );
}

/**
 * Checkbox Group
 */
interface CheckboxOption {
  value: string;
  label: string;
  description?: string;
}

interface CheckboxGroupProps {
  label?: string;
  description?: string;
  options: CheckboxOption[];
  value: string[];
  onChange: (value: string[]) => void;
  error?: string;
}

export function CheckboxGroup({
  label,
  description,
  options,
  value = [],
  onChange,
  error,
}: CheckboxGroupProps) {
  const handleToggle = (optValue: string) => {
    if (value.includes(optValue)) {
      onChange(value.filter((v) => v !== optValue));
    } else {
      onChange([...value, optValue]);
    }
  };

  return (
    <div className="space-y-2">
      {label && <Label className="text-sm font-medium text-foreground">{label}</Label>}
      {description && <p className="text-xs text-muted-foreground">{description}</p>}
      <div className="space-y-2 mt-2">
        {options.map((option) => {
          const checked = value.includes(option.value);
          return (
            <div key={option.value} className="flex items-start gap-3">
              <Checkbox
                id={`check-${option.value}`}
                checked={checked}
                onCheckedChange={() => handleToggle(option.value)}
                className="mt-0.5 border-border"
              />
              <div className="space-y-0.5">
                <label
                  htmlFor={`check-${option.value}`}
                  className="text-sm font-medium text-foreground cursor-pointer"
                >
                  {option.label}
                </label>
                {option.description && (
                  <p className="text-xs text-muted-foreground">{option.description}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {error && <p className="text-xs text-destructive font-medium mt-1">{error}</p>}
    </div>
  );
}

/**
 * RadioGroup component
 */
interface RadioGroupProps {
  label?: string;
  description?: string;
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

export function CustomRadioGroup({
  label,
  description,
  options,
  value,
  onChange,
  error,
}: RadioGroupProps) {
  return (
    <div className="space-y-2">
      {label && <Label className="text-sm font-medium text-foreground">{label}</Label>}
      {description && <p className="text-xs text-muted-foreground">{description}</p>}
      <RadioGroup value={value} onValueChange={onChange} className="space-y-2 mt-2">
        {options.map((option) => (
          <div key={option.value} className="flex items-center gap-3">
            <RadioGroupItem value={option.value} id={`radio-${option.value}`} className="border-border" />
            <label
              htmlFor={`radio-${option.value}`}
              className="text-sm font-medium text-foreground cursor-pointer"
            >
              {option.label}
            </label>
          </div>
        ))}
      </RadioGroup>
      {error && <p className="text-xs text-destructive font-medium mt-1">{error}</p>}
    </div>
  );
}

/**
 * Toggle/Switch Component
 */
interface ToggleProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function Toggle({ label, description, checked, onChange }: ToggleProps) {
  return (
    <div className="flex items-center justify-between p-3 border border-border rounded-xl bg-card">
      <div className="space-y-0.5 pr-4">
        <label className="text-sm font-medium text-foreground cursor-pointer">{label}</label>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 bg-muted",
          checked && "bg-primary"
        )}
      >
        <span
          className={cn(
            "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out translate-x-0",
            checked && "translate-x-5"
          )}
        />
      </button>
    </div>
  );
}

/**
 * DatePicker component
 */
interface DatePickerProps {
  label?: string;
  value?: Date;
  onChange: (date?: Date) => void;
  description?: string;
  error?: string;
}

export function DatePicker({ label, value, onChange, description, error }: DatePickerProps) {
  return (
    <div className="space-y-1.5 w-full">
      {label && <Label className="text-sm font-medium text-foreground">{label}</Label>}
      <Popover>
        <PopoverTrigger
          className={cn(
            "inline-flex items-center justify-start rounded-xl text-sm font-normal border border-border bg-background hover:bg-background hover:text-foreground text-left w-full h-10 px-3 py-2 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
            !value && "text-muted-foreground",
            error && "border-destructive"
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground" />
          {value ? formatDate(value, { month: "short", day: "numeric", year: "numeric" }) : <span>Pick a date</span>}
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0 bg-popover border-border" align="start">
          <Calendar
            mode="single"
            selected={value}
            onSelect={onChange}
            className="bg-popover"
          />
        </PopoverContent>
      </Popover>
      {error && <p className="text-xs text-destructive font-medium">{error}</p>}
      {description && !error && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}
    </div>
  );
}

/**
 * FileUpload placeholder
 */
interface FileUploadProps {
  label?: string;
  description?: string;
  error?: string;
  accept?: string;
}

export function FileUpload({ label, description, error, accept = "image/*" }: FileUploadProps) {
  const [dragActive, setDragActive] = React.useState(false);
  const [file, setFile] = React.useState<{ name: string; size: string } | null>(null);
  const [progress, setProgress] = React.useState(0);
  const [uploading, setUploading] = React.useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const simulateUpload = (fileName: string, fileSizeBytes: number) => {
    setUploading(true);
    setProgress(0);
    const sizeKB = (fileSizeBytes / 1024).toFixed(1) + " KB";
    setFile({ name: fileName, size: sizeKB });
    
    let current = 0;
    const interval = setInterval(() => {
      current += 10;
      setProgress(current);
      if (current >= 100) {
        clearInterval(interval);
        setUploading(false);
      }
    }, 150);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      simulateUpload(droppedFile.name, droppedFile.size);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      simulateUpload(selectedFile.name, selectedFile.size);
    }
  };

  return (
    <div className="space-y-1.5 w-full">
      {label && <Label className="text-sm font-medium text-foreground">{label}</Label>}
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        className={cn(
          "relative flex flex-col items-center justify-center border-2 border-dashed border-border rounded-xl p-6 bg-muted/10 hover:bg-muted/20 transition-colors text-center cursor-pointer",
          dragActive && "border-primary bg-primary/5",
          error && "border-destructive"
        )}
      >
        <input
          type="file"
          accept={accept}
          onChange={handleFileChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={uploading}
        />
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-background border border-border shadow-sm mb-3">
          <Upload className="h-5 w-5 text-muted-foreground" />
        </div>
        <p className="text-sm font-medium text-foreground">
          Drag & drop your files here, or <span className="text-primary hover:underline">browse</span>
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          {description || "Supports PNG, JPG, JPEG up to 10MB"}
        </p>
      </div>

      {file && (
        <div className="flex items-center gap-3 p-3 border border-border rounded-xl bg-card shadow-sm animate-fade-in mt-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/40 text-accent-foreground">
            <FileText className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-0 space-y-1">
            <p className="text-sm font-medium text-foreground truncate">{file.name}</p>
            <p className="text-xs text-muted-foreground">{file.size} • {uploading ? `Uploading (${progress}%)` : "Uploaded"}</p>
            {uploading && (
              <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>
            )}
          </div>
          {!uploading && (
            <button
              onClick={() => setFile(null)}
              className="text-muted-foreground hover:text-destructive p-1 rounded-md hover:bg-muted"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      )}
      {error && <p className="text-xs text-destructive font-medium mt-1">{error}</p>}
    </div>
  );
}

/**
 * RichText placeholder component
 */
interface RichTextProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  description?: string;
  error?: string;
}

export function RichText({ label, value, onChange, description, error }: RichTextProps) {
  const [activeStyles, setActiveStyles] = React.useState<string[]>([]);
  
  const toggleStyle = (style: string) => {
    if (activeStyles.includes(style)) {
      setActiveStyles(activeStyles.filter((s) => s !== style));
    } else {
      setActiveStyles([...activeStyles, style]);
    }
  };

  const isStyleActive = (style: string) => activeStyles.includes(style);

  return (
    <div className="space-y-1.5 w-full">
      {label && <Label className="text-sm font-medium text-foreground">{label}</Label>}
      <div className={cn("border border-border rounded-xl bg-card overflow-hidden focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2", error && "border-destructive")}>
        {/* Editor Toolbar */}
        <div className="flex items-center gap-1 p-2 bg-muted/40 border-b border-border flex-wrap">
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => toggleStyle("bold")}
            className={cn("h-8 w-8 text-muted-foreground", isStyleActive("bold") && "bg-accent text-accent-foreground")}
            title="Bold"
          >
            <Bold className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => toggleStyle("italic")}
            className={cn("h-8 w-8 text-muted-foreground", isStyleActive("italic") && "bg-accent text-accent-foreground")}
            title="Italic"
          >
            <Italic className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => toggleStyle("underline")}
            className={cn("h-8 w-8 text-muted-foreground", isStyleActive("underline") && "bg-accent text-accent-foreground")}
            title="Underline"
          >
            <Underline className="h-4 w-4" />
          </Button>
          <div className="h-4 w-[1px] bg-border mx-1" />
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => toggleStyle("bullet")}
            className={cn("h-8 w-8 text-muted-foreground", isStyleActive("bullet") && "bg-accent text-accent-foreground")}
            title="Bullet List"
          >
            <List className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => toggleStyle("number")}
            className={cn("h-8 w-8 text-muted-foreground", isStyleActive("number") && "bg-accent text-accent-foreground")}
            title="Numbered List"
          >
            <ListOrdered className="h-4 w-4" />
          </Button>
          <div className="h-4 w-[1px] bg-border mx-1" />
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            className="h-8 w-8 text-muted-foreground"
            title="Insert Link"
          >
            <Link2 className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => toggleStyle("code")}
            className={cn("h-8 w-8 text-muted-foreground", isStyleActive("code") && "bg-accent text-accent-foreground")}
            title="Code Block"
          >
            <Code className="h-4 w-4" />
          </Button>
        </div>
        
        {/* Editor Textarea content */}
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={cn(
            "w-full h-40 p-4 bg-background border-0 outline-none text-sm placeholder:text-muted-foreground resize-y",
            isStyleActive("bold") && "font-bold",
            isStyleActive("italic") && "italic",
            isStyleActive("underline") && "underline",
            isStyleActive("code") && "font-mono bg-muted/20"
          )}
          placeholder="Start writing rich CMS content..."
        />
      </div>
      {error && <p className="text-xs text-destructive font-medium">{error}</p>}
      {description && !error && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}
    </div>
  );
}
