export const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

export const OPTION_FIELD_TYPES = ["SELECT", "MULTI_SELECT"];

export const normalizeFieldOptions = (options: unknown): string[] => {
  if (!Array.isArray(options)) return [];
  return [...new Set(options.map((option) => String(option).trim()).filter(Boolean))];
};

export const getFieldOptions = (field: any): string[] =>
  normalizeFieldOptions(field?.settings?.options ?? field?.options);
