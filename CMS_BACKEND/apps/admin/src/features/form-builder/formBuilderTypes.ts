export type FieldType =
  | "TEXT"
  | "TEXTAREA"
  | "NUMBER"
  | "EMAIL"
  | "PASSWORD"
  | "PHONE"
  | "DATE"
  | "DATETIME"
  | "TIME"
  | "SELECT"
  | "MULTI_SELECT"
  | "RADIO"
  | "CHECKBOX"
  | "CHECKBOX_GROUP"
  | "FILE"
  | "IMAGE"
  | "URL"
  | "COLOR"
  | "RANGE"
  | "HIDDEN";

export type OptionSchema = {
  id: string;
  label: string;
  value: string;
};

export type FieldSchema = {
  id: string;
  type: FieldType;
  name: string;
  label: string;
  placeholder?: string;
  helpText?: string;
  defaultValue?: string;
  required?: boolean;
  validation?: {
    required?: boolean;
    minLength?: number;
    maxLength?: number;
    min?: number;
    max?: number;
    regex?: string;
  };
  settings?: {
    readonly?: boolean;
    hidden?: boolean;
    disabled?: boolean;
    clearable?: boolean;
  };
  options?: OptionSchema[];
};

export type LayoutSchema = {
  columns: number;
  labelPosition: "top" | "left" | "right";
};

export type FormSchema = {
  layout: LayoutSchema;
  fields: FieldSchema[];
};

export type FormRecord = {
  id: string;
  name: string;
  title: string;
  slug: string;
  description?: string | null;
  schema: FormSchema;
  status: "ACTIVE" | "INACTIVE" | "ARCHIVED" | "PENDING";
  version: number;
};

export const defaultSchema: FormSchema = {
  layout: {
    columns: 1,
    labelPosition: "top",
  },
  fields: [],
};

export const slugify = (text: string) => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "_")
    .replace(/^_+|_+$/g, "");
};
