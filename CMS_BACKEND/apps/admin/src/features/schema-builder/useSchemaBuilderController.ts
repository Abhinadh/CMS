import React, { useState, useEffect, useCallback } from "react";
import { API_BASE, OPTION_FIELD_TYPES, normalizeFieldOptions } from "./schemaBuilderUtils";

export function useSchemaBuilderController() {
  // Authentication State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginEmail, setLoginEmail] = useState(process.env.NEXT_PUBLIC_DEFAULT_ADMIN_EMAIL || "");
  const [loginPassword, setLoginPassword] = useState(process.env.NEXT_PUBLIC_DEFAULT_ADMIN_PASSWORD || "");
  const [loginError, setLoginError] = useState("");
  const [loading, setLoading] = useState(false);

  // Live Application States
  const [users, setUsers] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [permissions, setPermissions] = useState<any[]>([]);
  const [modules, setModules] = useState<any[]>([]);
  const [featureFlags, setFeatureFlags] = useState<any[]>([]);
  const [systemConfigs, setSystemConfigs] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  // Metadata & Schema Builder States
  const [collections, setCollections] = useState<any[]>([]);
  const [allCollections, setAllCollections] = useState<any[]>([]);
  const [collectionsPage, setCollectionsPage] = useState(1);
  const [collectionsTotalPages, setCollectionsTotalPages] = useState(1);
  const [selectedCollectionId, setSelectedCollectionId] = useState<string>("");
  const [selectedCollectionDetail, setSelectedCollectionDetail] = useState<any>(null);
  const [sqlPreview, setSqlPreview] = useState<string>("");
  const [schemaStatus, setSchemaStatus] = useState<any>(null);

  // Unified Single-Page Table Creator States
  const [isCreatingNewTable, setIsCreatingNewTable] = useState(false);
  const [newTableForm, setNewTableForm] = useState({ name: "", slug: "", tableName: "", description: "", icon: "Database" });
  const [newTableFields, setNewTableFields] = useState<any[]>([
    { fieldName: "title", displayName: "Title", fieldType: "TEXT", optionsString: "", required: true, unique: false, indexed: true, targetCollectionId: "", relationType: "MANY_TO_ONE", relationName: "" }
  ]);

  // Dynamic Content Manager States
  const [selectedContentColId, setSelectedContentColId] = useState("");
  const [contentRecords, setContentRecords] = useState<any[]>([]);
  const [showContentModal, setShowContentModal] = useState(false);
  const [editingContentRecord, setEditingContentRecord] = useState<any>(null);
  const [contentFormState, setContentFormState] = useState<any>({});
  // Cache of fetched related collection records keyed by collection slug
  const [relatedRecordsCache, setRelatedRecordsCache] = useState<Record<string, any[]>>({});

  // Edit Collection Details States
  const [showEditCollectionModal, setShowEditCollectionModal] = useState(false);
  const [editCollectionForm, setEditCollectionForm] = useState({ name: "", slug: "", description: "", icon: "Database" });
  
  // Modals
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [userForm, setUserForm] = useState({ firstName: "", lastName: "", email: "", roles: ["Viewer"], status: "ACTIVE", password: "" });

  const [showRoleModal, setShowRoleModal] = useState(false);
  const [roleForm, setRoleForm] = useState({ name: "", description: "" });

  const [showCollectionModal, setShowCollectionModal] = useState(false);
  const [collectionForm, setCollectionForm] = useState({ name: "", slug: "", tableName: "", description: "", icon: "Database" });

  const [showFieldModal, setShowFieldModal] = useState(false);
  const [editingField, setEditingField] = useState<any>(null);
  const [fieldForm, setFieldForm] = useState({ fieldName: "", displayName: "", fieldType: "TEXT", required: false, unique: false, indexed: false, optionsString: "" });

  const [showDeleteFieldModal, setShowDeleteFieldModal] = useState(false);
  const [fieldToDelete, setFieldToDelete] = useState<any>(null);

  const [showRelationModal, setShowRelationModal] = useState(false);
  const [relationForm, setRelationForm] = useState({ targetCollectionId: "", relationType: "MANY_TO_ONE", relationName: "" });

  const [showIndexModal, setShowIndexModal] = useState(false);
  const [indexForm, setIndexForm] = useState({ fields: [] as string[], indexType: "NORMAL" });

  const [showValidationModal, setShowValidationModal] = useState(false);
  const [selectedFieldId, setSelectedFieldId] = useState("");
  const [validationForm, setValidationForm] = useState({ validationType: "REQUIRED", validationValue: "true", message: "This field is required" });

  // Active Menu Navigation
  const [activeTab, setActiveTab] = useState("schema-builder");

  // Role Permissions Selection Matrix
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [selectedRolePerms, setSelectedRolePerms] = useState<string[]>([]);

  // Centralized HTTP client
  const apiFetch = useCallback(async (path: string, options: RequestInit = {}) => {
    const headers = {
      "Content-Type": "application/json",
      ...options.headers,
    };

    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      credentials: "include",
    });

    const json = await response.json();
    if (!response.ok) {
      throw new Error(json.message || "API request failed");
    }
    return json.data;
  }, []);

  // Paginated HTTP client
  const apiFetchPaginated = useCallback(async (path: string, options: RequestInit = {}) => {
    const headers = {
      "Content-Type": "application/json",
      ...options.headers,
    };

    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      credentials: "include",
    });

    const json = await response.json();
    if (!response.ok) {
      throw new Error(json.message || "API request failed");
    }
    return {
      data: json.data,
      meta: json.meta,
    };
  }, []);

  // Recursive pagination fetcher
  const apiFetchAll = useCallback(async (path: string, limit = 20, options: RequestInit = {}) => {
    let page = 1;
    let allItems: any[] = [];
    let hasMore = true;

    while (hasMore) {
      const separator = path.includes("?") ? "&" : "?";
      const paginatedPath = `${path}${separator}page=${page}&limit=${limit}`;
      const data = await apiFetch(paginatedPath, options);
      const items = Array.isArray(data) ? data : (data?.items || data || []);
      if (!Array.isArray(items)) {
        break;
      }
      allItems = [...allItems, ...items];
      if (items.length < limit) {
        hasMore = false;
      } else {
        page++;
      }
    }
    return allItems;
  }, [apiFetch]);

  // Load collections with limit 12
  const loadCollections = useCallback(async (page: number) => {
    try {
      const res = await apiFetchPaginated(`/api/metadata/collections?page=${page}&limit=12`);
      const colList = Array.isArray(res.data) ? res.data : (res.data?.items || []);
      setCollections(colList);
      
      const total = res.meta?.total || colList.length;
      setCollectionsTotalPages(Math.ceil(total / 12));
      
      if (colList.length > 0 && !selectedCollectionId) {
        setSelectedCollectionId(colList[0].id);
      }

      // Fetch all collections recursively for dropdown inputs
      const allRes = await apiFetchAll("/api/metadata/collections");
      setAllCollections(allRes);
    } catch (err) {
      console.error("Failed to load collections:", err);
    }
  }, [apiFetchPaginated, selectedCollectionId, apiFetchAll]);

  // Fetch all core resources
  const loadAllData = useCallback(async () => {
    setLoading(true);
    
    // 1. Users
    try {
      const usersData = await apiFetch("/api/users");
      setUsers(usersData.items || usersData || []);
    } catch (err) {
      console.error("Failed to load users:", err);
    }

    // 2. Roles
    try {
      const rolesData = await apiFetch("/api/roles");
      const rolesList = rolesData.items || rolesData || [];
      setRoles(rolesList);
      if (rolesList.length > 0 && !selectedRoleId) {
        setSelectedRoleId(rolesList[0].id);
      }
    } catch (err) {
      console.error("Failed to load roles:", err);
    }

    // 3. Permissions
    try {
      const permsData = await apiFetch("/api/permissions");
      setPermissions(permsData.items || permsData || []);
    } catch (err) {
      console.error("Failed to load permissions:", err);
    }

    // 4. CMS Modules
    try {
      const modulesData = await apiFetch("/api/settings/modules");
      setModules(modulesData.items || modulesData || []);
    } catch (err) {
      console.error("Failed to load modules:", err);
    }

    // 5. Feature Flags
    try {
      const flagsData = await apiFetch("/api/feature-flags");
      setFeatureFlags(flagsData.items || flagsData || []);
    } catch (err) {
      console.error("Failed to load feature flags:", err);
    }

    // 6. System Configs
    try {
      const configsData = await apiFetch("/api/system-configs");
      setSystemConfigs(configsData.items || configsData || []);
    } catch (err) {
      console.error("Failed to load system configs:", err);
    }

    // 7. Audit Logs
    try {
      const logsData = await apiFetch("/api/audit-logs");
      setAuditLogs(logsData.items || logsData || []);
    } catch (err) {
      console.error("Failed to load audit logs:", err);
    }

    // 8. Collections
    await loadCollections(collectionsPage);

    // 9. Notifications
    try {
      const notifData = await apiFetch("/api/notifications");
      setNotifications(notifData.items || notifData || []);
    } catch (err) {
      console.error("Failed to load notifications:", err);
    }

    setLoading(false);
  }, [apiFetch, collectionsPage, loadCollections, selectedRoleId, selectedCollectionId]);

  // Load single collection details (fields, relationships, indexes, previews)
  const loadCollectionDetails = useCallback(async (colId: string) => {
    if (!colId) return;
    try {
      const colDetail = await apiFetch(`/api/metadata/collections/${colId}`);
      setSelectedCollectionDetail(colDetail);

      const preview = await apiFetch(`/api/schema-builder/collections/${colId}/sql-preview`);
      setSqlPreview(preview.sql || "");

      const status = await apiFetch(`/api/schema-builder/collections/${colId}/status`);
      setSchemaStatus(status);
    } catch (err) {
      console.error(`Failed to fetch details for collection ${colId}:`, err);
    }
  }, [apiFetch]);

  // Trigger collections refresh when selected collection changes
  useEffect(() => {
    if (selectedCollectionId && activeTab === "schema-builder") {
      loadCollectionDetails(selectedCollectionId);
    }
  }, [selectedCollectionId, activeTab, loadCollectionDetails]);

  // Load collections when collectionsPage changes
  useEffect(() => {
    apiFetch("/api/auth/profile").then(() => loadCollections(collectionsPage)).catch(() => undefined);
  }, [apiFetch, collectionsPage, loadCollections]);

  // Check login state on mount
  useEffect(() => {
    apiFetch("/api/auth/profile").then(() => {
      setIsLoggedIn(true);
      loadAllData();
    }).catch(() => undefined);
  }, [apiFetch, loadAllData]);

  // Sync role matrix local selections
  useEffect(() => {
    const activeRole = roles.find((r) => r.id === selectedRoleId);
    if (activeRole && activeRole.rolePermissions) {
      const permNames = activeRole.rolePermissions.map((rp: any) => rp.permission?.name || rp.permissionId);
      setSelectedRolePerms(permNames);
    } else {
      setSelectedRolePerms([]);
    }
  }, [selectedRoleId, roles]);

  // Actions
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Invalid credentials");
      }
      setIsLoggedIn(true);
      loadAllData();
    } catch (err: any) {
      setLoginError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    void apiFetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    setIsLoggedIn(false);
    setUsers([]);
    setRoles([]);
    setCollections([]);
    setAllCollections([]);
  };

  // User CRUD
  const openAddUser = () => {
    setEditingUser(null);
    setUserForm({
      firstName: "",
      lastName: "",
      email: "",
      roles: roles[0]?.id ? [roles[0].id] : [],
      status: "ACTIVE",
      password: process.env.NEXT_PUBLIC_DEFAULT_USER_PASSWORD || "",
    });
    setShowUserModal(true);
  };

  const openEditUser = (user: any) => {
    setEditingUser(user);
    const assignedRoles = user.userRoles ? user.userRoles.map((ur: any) => ur.roleId || ur.role?.id).filter(Boolean) : [];
    setUserForm({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      roles: assignedRoles,
      status: user.status,
      password: ""
    });
    setShowUserModal(true);
  };

  const saveUser = async () => {
    if (!userForm.firstName || !userForm.lastName || !userForm.email) {
      alert("Please fill all required fields");
      return;
    }
    setLoading(true);
    try {
      if (editingUser) {
        await apiFetch(`/api/users/${editingUser.id}`, {
          method: "PUT",
          body: JSON.stringify({
            firstName: userForm.firstName,
            lastName: userForm.lastName,
            email: userForm.email,
            roleIds: userForm.roles,
            status: userForm.status,
            version: editingUser.version
          }),
        });
      } else {
        await apiFetch("/api/users", {
          method: "POST",
          body: JSON.stringify({
            firstName: userForm.firstName,
            lastName: userForm.lastName,
            email: userForm.email,
            password: userForm.password,
            status: userForm.status,
            roleIds: userForm.roles,
          }),
        });
      }
      setShowUserModal(false);
      await loadAllData();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (userId: string) => {
    if (confirm("Are you sure you want to soft delete this user?")) {
      setLoading(true);
      try {
        await apiFetch(`/api/users/${userId}`, { method: "DELETE" });
        await loadAllData();
      } catch (err: any) {
        alert(err.message);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleCreateRole = async () => {
    if (!roleForm.name) {
      alert("Role Name is required");
      return;
    }
    setLoading(true);
    try {
      await apiFetch("/api/roles", {
        method: "POST",
        body: JSON.stringify(roleForm)
      });
      setShowRoleModal(false);
      setRoleForm({ name: "", description: "" });
      await loadAllData();
      alert("Access Role created successfully!");
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Role Permissions Sync
  const togglePermission = (permName: string) => {
    if (selectedRolePerms.includes(permName)) {
      setSelectedRolePerms(selectedRolePerms.filter((p) => p !== permName));
    } else {
      setSelectedRolePerms([...selectedRolePerms, permName]);
    }
  };

  const saveRolePermissions = async () => {
    const activeRole = roles.find((r) => r.id === selectedRoleId);
    if (!activeRole) return;
    setLoading(true);
    try {
      await apiFetch(`/api/roles/${selectedRoleId}`, {
        method: "PUT",
        body: JSON.stringify({
          permissions: selectedRolePerms,
          version: activeRole.version,
        }),
      });
      alert("Role permissions synchronized successfully!");
      await loadAllData();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  // CMS Module Toggle
  const toggleModuleStatus = async (moduleId: string, currentStatus: string) => {
    const nextStatus = currentStatus === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    setLoading(true);
    try {
      await apiFetch(`/api/settings/modules/${moduleId}/status`, {
        method: "PUT",
        body: JSON.stringify({ status: nextStatus }),
      });
      await loadAllData();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Feature Flag Operations
  const toggleFeatureFlag = async (flagId: string, currentVal: boolean, key: string, version: number) => {
    setLoading(true);
    try {
      await apiFetch(`/api/feature-flags/${flagId}`, {
        method: "PUT",
        body: JSON.stringify({
          key,
          isEnabled: !currentVal,
          version,
        }),
      });
      await loadAllData();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  // System Configs Upsert
  const handleSaveConfig = async (key: string, value: string, description?: string) => {
    setLoading(true);
    try {
      await apiFetch("/api/system-configs", {
        method: "POST",
        body: JSON.stringify({ key, value, description }),
      });
      alert("Configuration saved successfully!");
      await loadAllData();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Notification Reader
  const markNotificationRead = async (id: string) => {
    try {
      await apiFetch(`/api/notifications/${id}/read`, { method: "PATCH" });
      await loadAllData();
    } catch (err) {
      console.error(err);
    }
  };

  // Metadata Collection Builder
  const handleCreateCollection = async () => {
    if (!collectionForm.name || !collectionForm.slug || !collectionForm.tableName) {
      alert("Please fill all required fields");
      return;
    }
    setLoading(true);
    try {
      const newCol = await apiFetch("/api/metadata/collections", {
        method: "POST",
        body: JSON.stringify(collectionForm),
      });
      setShowCollectionModal(false);
      setCollectionForm({ name: "", slug: "", tableName: "", description: "", icon: "Database" });
      setSelectedCollectionId(newCol.id);
      await loadAllData();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCollection = async (id: string) => {
    if (confirm(
      "⚠️ Deleting this collection will DROP the physical PostgreSQL table and remove ALL content records stored in it. This action CANNOT be undone.\n\nAre you sure you want to continue?"
    )) {
      setLoading(true);
      try {
        const result = await apiFetch(`/api/metadata/collections/${id}`, { method: "DELETE" });
        setSelectedCollectionId("");
        setSelectedCollectionDetail(null);
        await loadAllData();
        if (result?._warnings?.length) {
          alert(`Collection deleted.\n\nWarnings:\n${result._warnings.join("\n")}`);
        }
      } catch (err: any) {
        alert(err.message);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleUpdateCollection = async () => {
    if (!selectedCollectionDetail) return;
    setLoading(true);
    try {
      await apiFetch(`/api/metadata/collections/${selectedCollectionDetail.id}`, {
        method: "PUT",
        body: JSON.stringify({
          ...editCollectionForm,
          version: selectedCollectionDetail.version
        })
      });
      setShowEditCollectionModal(false);
      await loadAllData();
      await loadCollectionDetails(selectedCollectionDetail.id);
      alert("Collection metadata updated successfully!");
    } catch (err: any) {
      alert(`Update failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Metadata Field Builder
  const handleCreateField = async () => {
    if (!fieldForm.fieldName || !fieldForm.displayName) {
      alert("Please fill all required fields");
      return;
    }
    const options = normalizeFieldOptions(fieldForm.optionsString.split(","));
    if (OPTION_FIELD_TYPES.includes(fieldForm.fieldType) && options.length === 0) {
      alert("Please add at least one enum option for this field.");
      return;
    }
    const fieldData = Object.fromEntries(
      Object.entries(fieldForm).filter(([key]) => key !== "optionsString")
    );
    setLoading(true);
    try {
      await apiFetch(`/api/metadata/collections/${selectedCollectionId}/fields`, {
        method: "POST",
        body: JSON.stringify({
          ...fieldData,
          settings: OPTION_FIELD_TYPES.includes(fieldForm.fieldType) ? { options } : null,
        }),
      });
      setShowFieldModal(false);
      setFieldForm({ fieldName: "", displayName: "", fieldType: "TEXT", required: false, unique: false, indexed: false, optionsString: "" });
      await loadCollectionDetails(selectedCollectionId);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateField = async () => {
    if (!fieldForm.fieldName || !fieldForm.displayName) {
      alert("Please fill all required fields");
      return;
    }
    if (!editingField) return;
    const options = normalizeFieldOptions(fieldForm.optionsString.split(","));
    if (OPTION_FIELD_TYPES.includes(fieldForm.fieldType) && options.length === 0) {
      alert("Please add at least one enum option for this field.");
      return;
    }
    const fieldData = Object.fromEntries(
      Object.entries(fieldForm).filter(([key]) => key !== "optionsString")
    );
    setLoading(true);
    try {
      await apiFetch(`/api/metadata/fields/${editingField.id}`, {
        method: "PUT",
        body: JSON.stringify({
          ...fieldData,
          settings: OPTION_FIELD_TYPES.includes(fieldForm.fieldType)
            ? { ...(editingField.settings || {}), options }
            : null,
          version: editingField.version
        }),
      });
      setShowFieldModal(false);
      setEditingField(null);
      setFieldForm({ fieldName: "", displayName: "", fieldType: "TEXT", required: false, unique: false, indexed: false, optionsString: "" });
      await loadCollectionDetails(selectedCollectionId);
      alert("Field updated successfully!");
    } catch (err: any) {
      alert(`Update failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteField = (fieldId: string) => {
    const field = selectedCollectionDetail?.fields?.find((f: any) => f.id === fieldId);
    if (field) {
      setFieldToDelete(field);
      setShowDeleteFieldModal(true);
    }
  };

  const executeDeleteField = async (isHardDelete: boolean) => {
    if (!fieldToDelete) return;
    setShowDeleteFieldModal(false);
    setLoading(true);
    try {
      const url = `/api/metadata/fields/${fieldToDelete.id}${isHardDelete ? "?hardDelete=true" : ""}`;
      const res = await apiFetch(url, { method: "DELETE" });
      setFieldToDelete(null);
      await loadCollectionDetails(selectedCollectionId);
      alert(res.message || (isHardDelete ? "Field and database column deleted successfully!" : "Field soft-deleted successfully!"));
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Unified creator row operations
  const addFieldRow = () => {
    setNewTableFields([
      ...newTableFields,
      { fieldName: "", displayName: "", fieldType: "TEXT", optionsString: "", required: false, unique: false, indexed: false, targetCollectionId: "", relationType: "MANY_TO_ONE", relationName: "" }
    ]);
  };

  const removeFieldRow = (index: number) => {
    setNewTableFields(newTableFields.filter((_, i) => i !== index));
  };

  const updateFieldRow = (index: number, key: string, value: any) => {
    const updated = [...newTableFields];
    updated[index] = { ...updated[index], [key]: value };
    if (key === "fieldType" && value === "RELATION") {
      updated[index].relationType = "MANY_TO_ONE";
    }
    setNewTableFields(updated);
  };

  const handleBuildAndCreateSchema = async () => {
    if (!newTableForm.name || !newTableForm.slug || !newTableForm.tableName) {
      alert("Please fill all required table metadata fields (Name, Slug, Table Name).");
      return;
    }

    // Validate slug/tableName format
    const identifierRegex = /^[a-z0-9_]+$/;
    if (!identifierRegex.test(newTableForm.slug)) {
      alert(`Invalid slug "${newTableForm.slug}". Only lowercase letters (a-z), digits (0-9), and underscores (_) are allowed.`);
      return;
    }
    if (!identifierRegex.test(newTableForm.tableName)) {
      alert(`Invalid table name "${newTableForm.tableName}". Only lowercase letters (a-z), digits (0-9), and underscores (_) are allowed.`);
      return;
    }

    for (const f of newTableFields) {
      if (!f.fieldName || !f.displayName) {
        alert("Please make sure all field rows have a Field Name and Display Label.");
        return;
      }
      if (!identifierRegex.test(f.fieldName)) {
        alert(`Invalid field name "${f.fieldName}". Only lowercase letters, digits, and underscores are allowed.`);
        return;
      }
      if (f.fieldType === "RELATION" && (!f.targetCollectionId || !f.relationName)) {
        alert(`Please choose target collection and set relation name for field "${f.fieldName}".`);
        return;
      }
      if (f.fieldType === "RELATION" && f.relationName && !identifierRegex.test(f.relationName)) {
        alert(`Invalid relation name "${f.relationName}". Only lowercase letters, digits, and underscores are allowed.`);
        return;
      }
      if (OPTION_FIELD_TYPES.includes(f.fieldType) && normalizeFieldOptions((f.optionsString || "").split(",")).length === 0) {
        alert(`Please add at least one enum option for field "${f.fieldName}".`);
        return;
      }
    }

    // Build request payload for atomic endpoint
    const regularFields = newTableFields
      .filter((f) => f.fieldType !== "RELATION")
      .map((f) => ({
        fieldName: f.fieldName,
        displayName: f.displayName,
        fieldType: f.fieldType,
        required: f.required,
        unique: f.unique,
        indexed: f.indexed || f.unique,
        settings: OPTION_FIELD_TYPES.includes(f.fieldType)
          ? { options: normalizeFieldOptions((f.optionsString || "").split(",")) }
          : null,
      }));

    const relationFields = newTableFields
      .filter((f) => f.fieldType === "RELATION")
      .map((f) => ({
        targetCollectionId: f.targetCollectionId,
        relationType: f.relationType,
        relationName: f.relationName,
      }));

    setLoading(true);
    try {
      // Single atomic call: validates → creates collection (PENDING) →
      // creates fields → creates relationships → builds physical table → marks ACTIVE.
      // If anything fails, all metadata is rolled back automatically.
      const result = await apiFetch("/api/schema-builder/collections/create-and-build", {
        method: "POST",
        body: JSON.stringify({
          collection: newTableForm,
          fields: regularFields,
          relationships: relationFields,
        }),
      });

      const collectionId = result?.collection?.id;
      alert(`Table "${newTableForm.name}" created and deployed successfully!`);

      // Reset forms and return to schema-builder view
      setIsCreatingNewTable(false);
      setNewTableForm({ name: "", slug: "", tableName: "", description: "", icon: "Database" });
      setNewTableFields([
        { fieldName: "title", displayName: "Title", fieldType: "TEXT", optionsString: "", required: true, unique: false, indexed: true, targetCollectionId: "", relationType: "MANY_TO_ONE", relationName: "" }
      ]);
      if (collectionId) setSelectedCollectionId(collectionId);
      await loadAllData();
    } catch (err: any) {
      alert(`Schema creation failed:\n\n${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Dynamic Content Manager Handlers
  const loadContentRecords = useCallback(async (slug: string) => {
    setLoading(true);
    try {
      const res = await apiFetch(`/api/content/${slug}`);
      setContentRecords(res.items || res || []);
    } catch (err: any) {
      console.error(err);
      setContentRecords([]);
    } finally {
      setLoading(false);
    }
  }, [apiFetch]);

  useEffect(() => {
    if (selectedContentColId && activeTab === "content-manager") {
      const col = allCollections.find(c => c.id === selectedContentColId);
      if (col) {
        loadContentRecords(col.slug);
      }
    }
  }, [selectedContentColId, activeTab, allCollections, loadContentRecords]);

  useEffect(() => {
    if (activeTab === "content-manager" && allCollections.length > 0 && !selectedContentColId) {
      const activeCol = allCollections.find(c => c.status === "ACTIVE");
      if (activeCol) {
        setSelectedContentColId(activeCol.id);
      }
    }
  }, [activeTab, allCollections, selectedContentColId]);

  const handleSaveContentRecord = async () => {
    const col = allCollections.find(c => c.id === selectedContentColId);
    if (!col) return;
    setLoading(true);
    try {
      const payload = { ...contentFormState };
      col.fields?.forEach((f: any) => {
        if (f.fieldType === "JSON") {
          try {
            if (payload[f.fieldName] && typeof payload[f.fieldName] === 'string' && payload[f.fieldName].trim() !== "") {
              payload[f.fieldName] = JSON.parse(payload[f.fieldName]);
            } else if (!payload[f.fieldName] || payload[f.fieldName] === "") {
              payload[f.fieldName] = null;
            }
          } catch (e) {
            // Keep as string if parsing fails
          }
        }
      });

      if (editingContentRecord) {
        await apiFetch(`/api/content/${col.slug}/${editingContentRecord.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch(`/api/content/${col.slug}`, {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      setShowContentModal(false);
      await loadContentRecords(col.slug);
    } catch (err: any) {
      alert(`Save failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Fetch records from each related (target) collection for FK dropdowns.
  // Uses sourceRelationships from the active collection's metadata.
  const loadRelatedRecords = useCallback(async (col: any) => {
    const relationships: any[] = col.sourceRelationships || [];
    if (relationships.length === 0) return;
    const cache: Record<string, any[]> = {};
    await Promise.all(
      relationships.map(async (rel: any) => {
        if (!['MANY_TO_ONE', 'ONE_TO_ONE'].includes(rel.relationType)) return;
        const targetCol = allCollections.find((c) => c.id === rel.targetCollectionId);
        if (!targetCol) return;
        const slug = targetCol.slug;
        if (cache[slug]) return; // already fetched
        try {
          const res = await apiFetch(`/api/content/${slug}?limit=200`);
          cache[slug] = res?.items || res || [];
        } catch {
          cache[slug] = [];
        }
      })
    );
    setRelatedRecordsCache(cache);
  }, [apiFetch, allCollections]);

  const handleDeleteContentRecord = async (id: string) => {
    const col = allCollections.find(c => c.id === selectedContentColId);
    if (!col) return;
    if (confirm("Are you sure you want to delete this record?")) {
      setLoading(true);
      try {
        await apiFetch(`/api/content/${col.slug}/${id}`, { method: "DELETE" });
        await loadContentRecords(col.slug);
      } catch (err: any) {
        alert(err.message);
      } finally {
        setLoading(false);
      }
    }
  };

  // Index Manager
  const handleCreateIndex = async () => {
    if (indexForm.fields.length === 0) {
      alert("Please select at least one field");
      return;
    }
    setLoading(true);
    try {
      await apiFetch(`/api/metadata/collections/${selectedCollectionId}/indexes`, {
        method: "POST",
        body: JSON.stringify(indexForm),
      });
      setShowIndexModal(false);
      setIndexForm({ fields: [], indexType: "NORMAL" });
      await loadCollectionDetails(selectedCollectionId);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteIndex = async (indexId: string) => {
    if (confirm("Are you sure you want to drop this index definition?")) {
      setLoading(true);
      try {
        await apiFetch(`/api/metadata/collections/indexes/${indexId}`, { method: "DELETE" });
        await loadCollectionDetails(selectedCollectionId);
      } catch (err: any) {
        alert(err.message);
      } finally {
        setLoading(false);
      }
    }
  };

  // Relationship Manager
  const handleCreateRelationship = async () => {
    if (!relationForm.relationName || !relationForm.targetCollectionId) {
      alert("Please fill all fields");
      return;
    }
    setLoading(true);
    try {
      await apiFetch("/api/metadata/relationships", {
        method: "POST",
        body: JSON.stringify({
          sourceCollectionId: selectedCollectionId,
          targetCollectionId: relationForm.targetCollectionId,
          relationType: relationForm.relationType,
          relationName: relationForm.relationName,
        }),
      });
      setShowRelationModal(false);
      setRelationForm({ targetCollectionId: "", relationType: "MANY_TO_ONE", relationName: "" });
      await loadCollectionDetails(selectedCollectionId);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRelationship = async (relId: string) => {
    if (confirm("Are you sure you want to drop this relationship?")) {
      setLoading(true);
      try {
        await apiFetch(`/api/metadata/relationships/${relId}`, { method: "DELETE" });
        await loadCollectionDetails(selectedCollectionId);
      } catch (err: any) {
        alert(err.message);
      } finally {
        setLoading(false);
      }
    }
  };

  // Validations manager
  const handleCreateValidation = async () => {
    setLoading(true);
    try {
      await apiFetch(`/api/metadata/fields/${selectedFieldId}/validations`, {
        method: "POST",
        body: JSON.stringify({
          validationType: validationForm.validationType,
          validationValue: JSON.parse(validationForm.validationValue),
          message: validationForm.message,
        }),
      });
      setShowValidationModal(false);
      await loadCollectionDetails(selectedCollectionId);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteValidation = async (valId: string) => {
    if (confirm("Are you sure you want to remove this validation rule?")) {
      setLoading(true);
      try {
        await apiFetch(`/api/metadata/validations/${valId}`, { method: "DELETE" });
        await loadCollectionDetails(selectedCollectionId);
      } catch (err: any) {
        alert(err.message);
      } finally {
        setLoading(false);
      }
    }
  };

  // Database SQL Physical Builds
  const handleBuildTable = async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`/api/schema-builder/collections/${selectedCollectionId}/build`, {
        method: "POST",
      });
      alert(res.message || "Table built successfully!");
      await loadCollectionDetails(selectedCollectionId);
      await loadAllData();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRebuildTable = async () => {
    if (confirm("WARNING: Rebuilding will DROP the physical table and purge all its data in PostgreSQL. Do you want to proceed?")) {
      setLoading(true);
      try {
        const res = await apiFetch(`/api/schema-builder/collections/${selectedCollectionId}/rebuild`, {
          method: "POST",
          body: JSON.stringify({ confirmationToken: "CONFIRM_REBUILD" }),
        });
        alert(res.message || "Table rebuilt successfully!");
        await loadCollectionDetails(selectedCollectionId);
        await loadAllData();
      } catch (err: any) {
        alert(err.message);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleSyncSchema = async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`/api/schema-builder/collections/${selectedCollectionId}/sync`, {
        method: "POST",
      });
      alert(res.message || "Table schema synchronized successfully!");
      await loadCollectionDetails(selectedCollectionId);
      await loadAllData();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Helper groupings for permissions
  const getPermissionGroup = (resourceName: string) => {
    return permissions.filter((p) => p.resource === resourceName || p.name.split(".")[0] === resourceName);
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return {
    isLoggedIn,
    setIsLoggedIn,
    loginEmail,
    setLoginEmail,
    loginPassword,
    setLoginPassword,
    loginError,
    setLoginError,
    loading,
    setLoading,
    users,
    setUsers,
    roles,
    setRoles,
    permissions,
    setPermissions,
    modules,
    setModules,
    featureFlags,
    setFeatureFlags,
    systemConfigs,
    setSystemConfigs,
    auditLogs,
    setAuditLogs,
    notifications,
    setNotifications,
    showNotifications,
    setShowNotifications,
    collections,
    setCollections,
    allCollections,
    setAllCollections,
    collectionsPage,
    setCollectionsPage,
    collectionsTotalPages,
    setCollectionsTotalPages,
    selectedCollectionId,
    setSelectedCollectionId,
    selectedCollectionDetail,
    setSelectedCollectionDetail,
    sqlPreview,
    setSqlPreview,
    schemaStatus,
    setSchemaStatus,
    isCreatingNewTable,
    setIsCreatingNewTable,
    newTableForm,
    setNewTableForm,
    newTableFields,
    setNewTableFields,
    selectedContentColId,
    setSelectedContentColId,
    contentRecords,
    setContentRecords,
    showContentModal,
    setShowContentModal,
    editingContentRecord,
    setEditingContentRecord,
    contentFormState,
    setContentFormState,
    relatedRecordsCache,
    setRelatedRecordsCache,
    showEditCollectionModal,
    setShowEditCollectionModal,
    editCollectionForm,
    setEditCollectionForm,
    showUserModal,
    setShowUserModal,
    editingUser,
    setEditingUser,
    userForm,
    setUserForm,
    showRoleModal,
    setShowRoleModal,
    roleForm,
    setRoleForm,
    showCollectionModal,
    setShowCollectionModal,
    collectionForm,
    setCollectionForm,
    showFieldModal,
    setShowFieldModal,
    editingField,
    setEditingField,
    fieldForm,
    setFieldForm,
    showDeleteFieldModal,
    setShowDeleteFieldModal,
    fieldToDelete,
    setFieldToDelete,
    showRelationModal,
    setShowRelationModal,
    relationForm,
    setRelationForm,
    showIndexModal,
    setShowIndexModal,
    indexForm,
    setIndexForm,
    showValidationModal,
    setShowValidationModal,
    selectedFieldId,
    setSelectedFieldId,
    validationForm,
    setValidationForm,
    activeTab,
    setActiveTab,
    selectedRoleId,
    setSelectedRoleId,
    selectedRolePerms,
    setSelectedRolePerms,
    apiFetch,
    apiFetchPaginated,
    apiFetchAll,
    loadCollections,
    loadAllData,
    loadCollectionDetails,
    handleLogin,
    handleLogout,
    openAddUser,
    openEditUser,
    saveUser,
    deleteUser,
    handleCreateRole,
    togglePermission,
    saveRolePermissions,
    toggleModuleStatus,
    toggleFeatureFlag,
    handleSaveConfig,
    markNotificationRead,
    handleCreateCollection,
    handleDeleteCollection,
    handleUpdateCollection,
    handleCreateField,
    handleUpdateField,
    handleDeleteField,
    executeDeleteField,
    addFieldRow,
    removeFieldRow,
    updateFieldRow,
    handleBuildAndCreateSchema,
    loadContentRecords,
    handleSaveContentRecord,
    loadRelatedRecords,
    handleDeleteContentRecord,
    handleCreateIndex,
    handleDeleteIndex,
    handleCreateRelationship,
    handleDeleteRelationship,
    handleCreateValidation,
    handleDeleteValidation,
    handleBuildTable,
    handleRebuildTable,
    handleSyncSchema,
    getPermissionGroup,
    unreadCount,
  };
}
