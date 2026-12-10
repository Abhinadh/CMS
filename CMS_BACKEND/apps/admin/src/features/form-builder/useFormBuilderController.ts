import React, { useEffect, useMemo, useState } from "react";
import { apiFetch, apiFetchPaginated } from "@/lib/api";
import { FieldType, FieldSchema, LayoutSchema, FormSchema, FormRecord, defaultSchema, slugify } from "./formBuilderTypes";

export function useFormBuilderController() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [forms, setForms] = useState<FormRecord[]>([]);
  const [formsPage, setFormsPage] = useState(1);
  const [formsTotalPages, setFormsTotalPages] = useState(1);
  const [selectedFormId, setSelectedFormId] = useState("");
  const [activeTab, setActiveTab] = useState<"designer" | "preview" | "schema">("designer");
  const [activeFieldId, setActiveFieldId] = useState<string | null>(null);
  const [newFieldName, setNewFieldName] = useState("");

  // Form Creation Modal/Inline
  const [isCreatingForm, setIsCreatingForm] = useState(false);
  const [newFormMetadata, setNewFormMetadata] = useState({
    name: "",
    title: "",
    slug: "",
    description: "",
  });

  // Local editing copies for the selected form
  const [localName, setLocalName] = useState("");
  const [localTitle, setLocalTitle] = useState("");
  const [localSlug, setLocalSlug] = useState("");
  const [localDescription, setLocalDescription] = useState("");
  const [localStatus, setLocalStatus] = useState<"ACTIVE" | "INACTIVE" | "ARCHIVED" | "PENDING">("ACTIVE");
  const [localLayout, setLocalLayout] = useState<LayoutSchema>(defaultSchema.layout);
  const [localFields, setLocalFields] = useState<FieldSchema[]>([]);

  const [copied, setCopied] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const selectedForm = useMemo(
    () => forms.find((form) => form.id === selectedFormId) || null,
    [forms, selectedFormId]
  );

  const activeField = useMemo(
    () => localFields.find((f) => f.id === activeFieldId) || null,
    [localFields, activeFieldId]
  );

  const compiledSchema = useMemo((): FormSchema => {
    return {
      layout: localLayout,
      fields: localFields,
    };
  }, [localLayout, localFields]);

  // Load list of forms
  const loadForms = async (page = formsPage, selectId?: string) => {
    try {
      setLoading(true);
      const res = await apiFetchPaginated(`/api/forms?page=${page}&limit=12`);
      const list = Array.isArray(res.data) ? res.data : res.data?.items || [];
      setForms(list);

      const total = res.meta?.total || list.length;
      setFormsTotalPages(Math.ceil(total / 12));

      if (list.length > 0) {
        const nextId = selectId || list[0].id;
        setSelectedFormId(nextId);
      } else {
        setSelectedFormId("");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to load forms");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadForms(formsPage);
  }, [formsPage]);

  // Update local states when selected form changes
  useEffect(() => {
    if (selectedForm) {
      setLocalName(selectedForm.name);
      setLocalTitle(selectedForm.title);
      setLocalSlug(selectedForm.slug);
      setLocalDescription(selectedForm.description || "");
      setLocalStatus(selectedForm.status);

      const schema = (selectedForm.schema as any) || defaultSchema;
      setLocalLayout(schema.layout || defaultSchema.layout);
      setLocalFields(schema.fields || []);
      setActiveFieldId(schema.fields?.[0]?.id || null);
      setErrorMessage(null);
      setSuccessMessage(null);
    } else {
      setLocalName("");
      setLocalTitle("");
      setLocalSlug("");
      setLocalDescription("");
      setLocalFields([]);
      setActiveFieldId(null);
    }
  }, [selectedForm]);

  // Handle Form Creation
  const handleCreateForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFormMetadata.name || !newFormMetadata.slug || !newFormMetadata.title) {
      setErrorMessage("Please fill all required form metadata fields.");
      return;
    }

    try {
      setSaving(true);
      setErrorMessage(null);

      const created = await apiFetch("/api/forms", {
        method: "POST",
        body: JSON.stringify({
          ...newFormMetadata,
          schema: defaultSchema,
        }),
      });

      setSuccessMessage("Form definition created successfully!");
      setIsCreatingForm(false);
      setNewFormMetadata({ name: "", title: "", slug: "", description: "" });
      setFormsPage(1);
      await loadForms(1, created.id);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to create form");
    } finally {
      setSaving(false);
    }
  };

  // Handle Form Update / Save
  const handleSaveForm = async () => {
    if (!selectedForm) return;

    try {
      setSaving(true);
      setErrorMessage(null);
      setSuccessMessage(null);

      // Validate slug pattern before sending
      if (!/^[a-z0-9_]+$/.test(localSlug)) {
        throw new Error("Slug must contain only lowercase letters, digits, and underscores.");
      }

      // Check client-side constraints
      const fieldIds = new Set<string>();
      const fieldNames = new Set<string>();
      const optionIds = new Set<string>();

      for (const field of localFields) {
        if (!field.id || !field.name || !field.label) {
          throw new Error("Each field must have a valid ID, Name, and Label.");
        }
        if (fieldIds.has(field.id)) {
          throw new Error(`Duplicate Field ID detected: ${field.id}`);
        }
        fieldIds.add(field.id);

        if (fieldNames.has(field.name)) {
          throw new Error(`Duplicate field name inside form: ${field.name}`);
        }
        fieldNames.add(field.name);

        const optionBased = ["SELECT", "MULTI_SELECT", "RADIO", "CHECKBOX_GROUP"];
        if (optionBased.includes(field.type)) {
          if (!field.options || field.options.length === 0) {
            throw new Error(`Field "${field.label}" requires at least one option.`);
          }
          for (const opt of field.options) {
            if (!opt.id || !opt.label || opt.value === "") {
              throw new Error(`Options for field "${field.label}" must contain valid ID, Label, and Value.`);
            }
            if (optionIds.has(opt.id)) {
              throw new Error(`Duplicate Option ID detected: ${opt.id}`);
            }
            optionIds.add(opt.id);
          }
        }
      }

      const updated = await apiFetch(`/api/forms/${selectedForm.id}`, {
        method: "PUT",
        body: JSON.stringify({
          name: localName,
          title: localTitle,
          slug: localSlug,
          description: localDescription,
          status: localStatus,
          schema: compiledSchema,
          version: selectedForm.version,
        }),
      });

      setSuccessMessage("Form schema updated and saved successfully!");
      // Reload forms keeping active form selected
      await loadForms(formsPage, updated.id);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to save form schema");
    } finally {
      setSaving(false);
    }
  };

  // Handle Form Deletion
  const handleDeleteForm = async () => {
    if (!selectedForm) return;
    if (!confirm(`Are you sure you want to delete form "${selectedForm.name}"?`)) return;

    try {
      setSaving(true);
      await apiFetch(`/api/forms/${selectedForm.id}`, {
        method: "DELETE",
      });
      setSuccessMessage("Form deleted successfully.");
      await loadForms(formsPage);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to delete form");
    } finally {
      setSaving(false);
    }
  };

  // Add Field
  const addField = (type: FieldType, customName: string) => {
    const cleanName = slugify(customName);
    if (localFields.some((f) => f.name === cleanName)) {
      alert("A field with that name already exists!");
      return;
    }
    const newField: FieldSchema = {
      id: `field_${Date.now()}`,
      type,
      name: cleanName,
      label: customName,
      placeholder: customName,
      helpText: "",
      defaultValue: "",
      required: false,
      validation: {
        required: false,
      },
      settings: {
        readonly: false,
        hidden: false,
        disabled: false,
        clearable: true,
      },
      ...(type === "SELECT" || type === "MULTI_SELECT" || type === "RADIO" || type === "CHECKBOX_GROUP"
        ? {
            options: [
              { id: `opt_${Date.now()}_1`, label: "Option 1", value: "option_1" },
              { id: `opt_${Date.now()}_2`, label: "Option 2", value: "option_2" },
            ],
          }
        : {}),
    };

    const nextFields = [...localFields, newField];
    setLocalFields(nextFields);
    setActiveFieldId(newField.id);
  };

  // Delete Field
  const deleteField = (id: string) => {
    const nextFields = localFields.filter((f) => f.id !== id);
    setLocalFields(nextFields);
    if (activeFieldId === id) {
      setActiveFieldId(nextFields[0]?.id || null);
    }
  };

  // Update Active Field Fields
  const updateActiveField = (updater: (field: FieldSchema) => FieldSchema) => {
    if (!activeFieldId) return;
    setLocalFields((prev) =>
      prev.map((f) => (f.id === activeFieldId ? updater(f) : f))
    );
  };

  // Shift Field order
  const moveField = (index: number, direction: "up" | "down") => {
    const nextIndex = direction === "up" ? index - 1 : index + 1;
    if (nextIndex < 0 || nextIndex >= localFields.length) return;

    const list = [...localFields];
    const [moved] = list.splice(index, 1);
    list.splice(nextIndex, 0, moved);
    setLocalFields(list);
  };

  // Copy Schema to Clipboard
  const copyToClipboard = () => {
    navigator.clipboard.writeText(JSON.stringify(compiledSchema, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return {
    loading,
    setLoading,
    saving,
    setSaving,
    forms,
    setForms,
    formsPage,
    setFormsPage,
    formsTotalPages,
    setFormsTotalPages,
    selectedFormId,
    setSelectedFormId,
    activeTab,
    setActiveTab,
    activeFieldId,
    setActiveFieldId,
    newFieldName,
    setNewFieldName,
    isCreatingForm,
    setIsCreatingForm,
    newFormMetadata,
    setNewFormMetadata,
    localName,
    setLocalName,
    localTitle,
    setLocalTitle,
    localSlug,
    setLocalSlug,
    localDescription,
    setLocalDescription,
    localStatus,
    setLocalStatus,
    localLayout,
    setLocalLayout,
    localFields,
    setLocalFields,
    copied,
    setCopied,
    errorMessage,
    setErrorMessage,
    successMessage,
    setSuccessMessage,
    selectedForm,
    activeField,
    compiledSchema,
    loadForms,
    handleCreateForm,
    handleSaveForm,
    handleDeleteForm,
    addField,
    deleteField,
    updateActiveField,
    moveField,
    copyToClipboard,
  };
}
