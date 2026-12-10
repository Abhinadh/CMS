"use client";
import React, { useEffect, useMemo, useState } from "react";
import {
  Edit2,
  Eye,
  EyeOff,
  GitBranch,
  Link2,
  Menu as MenuIcon,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { apiFetch, apiFetchPaginated } from "@/lib/api";
import { Pagination } from "../../components/ui/pagination";

type MenuType = "CMS" | "APPLICATION";
type MenuStatus = "ACTIVE" | "INACTIVE";

type MenuRecord = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  menuType: MenuType;
  isDefault: boolean;
  status: MenuStatus;
  version: number;
};

type MenuItemRecord = {
  id: string;
  menuId: string;
  parentId?: string | null;
  title: string;
  route: string;
  icon?: string | null;
  moduleSlug?: string | null;
  permissionCode?: string | null;
  featureFlag?: string | null;
  sortOrder: number;
  isVisible: boolean;
  isExternal: boolean;
  externalUrl?: string | null;
  status: MenuStatus;
  version: number;
  children?: MenuItemRecord[];
};

type MenuForm = {
  name: string;
  slug: string;
  description: string;
  menuType: MenuType;
  isDefault: boolean;
  status: MenuStatus;
};

type ItemForm = {
  parentId: string;
  title: string;
  route: string;
  icon: string;
  moduleSlug: string;
  permissionCode: string;
  featureFlag: string;
  sortOrder: string;
  isVisible: boolean;
  isExternal: boolean;
  externalUrl: string;
  status: MenuStatus;
};

type ParentOption = {
  id: string;
  title: string;
  depth: number;
};

const emptyMenuForm: MenuForm = {
  name: "",
  slug: "",
  description: "",
  menuType: "CMS",
  isDefault: false,
  status: "ACTIVE",
};

const emptyItemForm: ItemForm = {
  parentId: "",
  title: "",
  route: "",
  icon: "",
  moduleSlug: "",
  permissionCode: "",
  featureFlag: "",
  sortOrder: "0",
  isVisible: true,
  isExternal: false,
  externalUrl: "",
  status: "ACTIVE",
};

const normalizeList = <T,>(data: any): T[] => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  return [];
};

const menuToForm = (menu: MenuRecord): MenuForm => ({
  name: menu.name || "",
  slug: menu.slug || "",
  description: menu.description || "",
  menuType: menu.menuType || "CMS",
  isDefault: Boolean(menu.isDefault),
  status: menu.status || "ACTIVE",
});

const itemToForm = (item: MenuItemRecord): ItemForm => ({
  parentId: item.parentId || "",
  title: item.title || "",
  route: item.route || "",
  icon: item.icon || "",
  moduleSlug: item.moduleSlug || "",
  permissionCode: item.permissionCode || "",
  featureFlag: item.featureFlag || "",
  sortOrder: String(item.sortOrder || 0),
  isVisible: Boolean(item.isVisible),
  isExternal: Boolean(item.isExternal),
  externalUrl: item.externalUrl || "",
  status: item.status || "ACTIVE",
});

const flattenTree = (items: MenuItemRecord[], depth = 0): ParentOption[] => {
  return items.flatMap((item) => [
    { id: item.id, title: item.title, depth },
    ...flattenTree(item.children || [], depth + 1),
  ]);
};

const collectBlockedParentIds = (
  items: MenuItemRecord[],
  activeId: string | null,
  blocked = new Set<string>(),
) => {
  for (const item of items) {
    if (item.id === activeId || blocked.has(item.parentId || "")) {
      blocked.add(item.id);
    }
    collectBlockedParentIds(item.children || [], activeId, blocked);
  }
  return blocked;
};

function MenuTree({
  items,
  activeId,
  level = 0,
  onCreateChild,
  onEdit,
  onDelete,
}: {
  items: MenuItemRecord[];
  activeId: string | null;
  level?: number;
  onCreateChild: (parentId: string) => void;
  onEdit: (item: MenuItemRecord) => void;
  onDelete: (item: MenuItemRecord) => void;
}) {
  if (items.length === 0 && level === 0) {
    return (
      <div className="border border-dashed border-white/10 rounded-xl p-6 text-center">
        <MenuIcon className="w-8 h-8 text-slate-600 mx-auto mb-3" />
        <p className="text-sm font-semibold text-slate-300">No menu items yet</p>
        <p className="text-xs text-slate-500 mt-1">Create a root item to start this menu.</p>
      </div>
    );
  }

  return (
    <div className={level === 0 ? "space-y-2" : "space-y-2 mt-2 pl-4 border-l border-white/5"}>
      {items.map((item) => {
        const isActive = item.id === activeId;
        return (
          <div
            key={item.id}
            className={`rounded-xl border transition ${
              isActive
                ? "bg-indigo-500/10 border-indigo-500/50"
                : "bg-slate-950/25 border-white/5 hover:border-white/10"
            }`}
          >
            <div className="p-3 flex items-start justify-between gap-3">
              <button
                type="button"
                onClick={() => onEdit(item)}
                className="min-w-0 flex-1 flex items-start gap-3 text-left cursor-pointer"
              >
                <span className="w-8 h-8 rounded-lg bg-slate-900 border border-white/5 flex items-center justify-center shrink-0 text-indigo-300">
                  <GitBranch className="w-4 h-4" />
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-2">
                    <span className="block text-sm font-semibold text-slate-100 truncate">{item.title}</span>
                    {item.isVisible ? (
                      <Eye className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    )}
                  </span>
                  <span className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-1 min-w-0">
                    <Link2 className="w-3 h-3 shrink-0" />
                    <span className="truncate">{item.isExternal ? item.externalUrl || item.route : item.route}</span>
                  </span>
                  <span className="flex flex-wrap gap-2 mt-2">
                    {item.permissionCode && (
                      <span className="text-[10px] font-mono text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-md px-2 py-0.5">
                        {item.permissionCode}
                      </span>
                    )}
                    {item.moduleSlug && (
                      <span className="text-[10px] font-mono text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 rounded-md px-2 py-0.5">
                        {item.moduleSlug}
                      </span>
                    )}
                    {item.status === "INACTIVE" && (
                      <span className="text-[10px] font-mono text-slate-400 bg-slate-900 border border-white/5 rounded-md px-2 py-0.5">
                        inactive
                      </span>
                    )}
                  </span>
                </span>
              </button>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onCreateChild(item.id)}
                  className="p-2 rounded-lg text-slate-500 hover:text-indigo-300 hover:bg-indigo-500/10 transition cursor-pointer"
                  title="Add child item"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onEdit(item)}
                  className="p-2 rounded-lg text-slate-500 hover:text-slate-100 hover:bg-white/5 transition cursor-pointer"
                  title="Edit item"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(item)}
                  className="p-2 rounded-lg text-slate-500 hover:text-red-300 hover:bg-red-500/10 transition cursor-pointer"
                  title="Delete item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {item.children && item.children.length > 0 && (
              <div className="px-3 pb-3">
                <MenuTree
                  items={item.children}
                  activeId={activeId}
                  level={level + 1}
                  onCreateChild={onCreateChild}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function MenuBuilderModule() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [menus, setMenus] = useState<MenuRecord[]>([]);
  const [menusPage, setMenusPage] = useState(1);
  const [menusTotalPages, setMenusTotalPages] = useState(1);
  const [selectedMenuId, setSelectedMenuId] = useState("");
  const [items, setItems] = useState<MenuItemRecord[]>([]);
  const [tree, setTree] = useState<MenuItemRecord[]>([]);
  const [menuForm, setMenuForm] = useState<MenuForm>(emptyMenuForm);
  const [editingMenuId, setEditingMenuId] = useState<string | null>(null);
  const [itemForm, setItemForm] = useState<ItemForm>(emptyItemForm);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);

  const selectedMenu = useMemo(
    () => menus.find((menu) => menu.id === selectedMenuId) || null,
    [menus, selectedMenuId],
  );
  const parentOptions = useMemo(() => flattenTree(tree), [tree]);
  const blockedParentIds = useMemo(
    () => collectBlockedParentIds(tree, editingItemId),
    [tree, editingItemId],
  );
  const editingItem = useMemo(
    () => items.find((item) => item.id === editingItemId) || null,
    [items, editingItemId],
  );

  const loadMenuDetails = async (menu: MenuRecord) => {
    const [itemData, treeData] = await Promise.all([
      apiFetch(`/api/menus/${menu.id}/items`),
      apiFetch(`/api/menus/${encodeURIComponent(menu.slug)}/tree`),
    ]);
    setItems(normalizeList<MenuItemRecord>(itemData));
    setTree(normalizeList<MenuItemRecord>(treeData));
  };

  const loadMenus = async (page = menusPage, preferredMenuId?: string, showLoader = true) => {
    if (showLoader) {
      setLoading(true);
    }

    try {
      const res = await apiFetchPaginated(`/api/menus?page=${page}&limit=12`);
      const menuList = normalizeList<MenuRecord>(res.data);
      
      const total = res.meta?.total || menuList.length;
      setMenusTotalPages(Math.ceil(total / 12));

      const nextMenu =
        menuList.find((menu) => menu.id === preferredMenuId) ||
        menuList.find((menu) => menu.id === selectedMenuId) ||
        menuList[0] ||
        null;

      setMenus(menuList);
      setSelectedMenuId(nextMenu?.id || "");
      setEditingMenuId(nextMenu?.id || null);
      setMenuForm(nextMenu ? menuToForm(nextMenu) : emptyMenuForm);
      setEditingItemId(null);
      setItemForm(emptyItemForm);

      if (nextMenu) {
        await loadMenuDetails(nextMenu);
      } else {
        setItems([]);
        setTree([]);
      }
    } catch (err: any) {
      alert(err.message || "Failed to load menus");
    } finally {
      if (showLoader) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    loadMenus(menusPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [menusPage]);

  const selectMenu = async (menuId: string) => {
    const menu = menus.find((candidate) => candidate.id === menuId);
    if (!menu) return;

    setSelectedMenuId(menu.id);
    setEditingMenuId(menu.id);
    setMenuForm(menuToForm(menu));
    setEditingItemId(null);
    setItemForm(emptyItemForm);
    setSaving(true);
    try {
      await loadMenuDetails(menu);
    } catch (err: any) {
      alert(err.message || "Failed to load menu details");
    } finally {
      setSaving(false);
    }
  };

  const startNewMenu = () => {
    setEditingMenuId(null);
    setMenuForm(emptyMenuForm);
  };

  const saveMenu = async () => {
    const name = menuForm.name.trim();
    const slug = menuForm.slug.trim();

    if (!name || !slug) {
      alert("Menu name and slug are required");
      return;
    }

    if (!/^[a-z0-9_]+$/.test(slug)) {
      alert("Slug can use only lowercase letters, numbers, and underscores");
      return;
    }

    const payload = {
      name,
      slug,
      description: menuForm.description.trim() || null,
      menuType: menuForm.menuType,
      isDefault: menuForm.isDefault,
      status: menuForm.status,
    };

    setSaving(true);
    try {
      const savedMenu = editingMenuId
        ? await apiFetch(`/api/menus/${editingMenuId}`, {
            method: "PUT",
            body: JSON.stringify({
              ...payload,
              version: selectedMenu?.version || 1,
            }),
          })
        : await apiFetch("/api/menus", {
            method: "POST",
            body: JSON.stringify(payload),
          });

      const isNew = !editingMenuId;
      if (isNew) {
        setMenusPage(1);
      }
      await loadMenus(isNew ? 1 : menusPage, savedMenu?.id || editingMenuId || undefined, false);
    } catch (err: any) {
      alert(err.message || "Failed to save menu");
    } finally {
      setSaving(false);
    }
  };

  const deleteMenu = async () => {
    if (!selectedMenu) return;
    if (items.length > 0) {
      alert("Delete this menu's items before deleting the menu.");
      return;
    }

    if (!window.confirm(`Delete menu "${selectedMenu.name}"?`)) return;

    setSaving(true);
    try {
      await apiFetch(`/api/menus/${selectedMenu.id}`, { method: "DELETE" });
      await loadMenus(menusPage, undefined, false);
    } catch (err: any) {
      alert(err.message || "Failed to delete menu");
    } finally {
      setSaving(false);
    }
  };

  const getNextSortOrder = (parentId: string) => {
    const siblingOrders = items
      .filter((item) => (item.parentId || "") === parentId)
      .map((item) => item.sortOrder || 0);
    const highestOrder = siblingOrders.length ? Math.max(...siblingOrders) : -10;
    return String(highestOrder + 10);
  };

  const openCreateItem = (parentId = "") => {
    setEditingItemId(null);
    setItemForm({
      ...emptyItemForm,
      parentId,
      sortOrder: getNextSortOrder(parentId),
    });
  };

  const openEditItem = (item: MenuItemRecord) => {
    setEditingItemId(item.id);
    setItemForm(itemToForm(item));
  };

  const saveItem = async () => {
    if (!selectedMenu) {
      alert("Create or select a menu first");
      return;
    }

    const title = itemForm.title.trim();
    const route = itemForm.route.trim();
    const sortOrder = Number.parseInt(itemForm.sortOrder, 10);

    if (!title || !route) {
      alert("Item title and route are required");
      return;
    }

    if (itemForm.isExternal && !itemForm.externalUrl.trim()) {
      alert("External URL is required for external menu items");
      return;
    }

    const payload = {
      parentId: itemForm.parentId || null,
      title,
      route,
      icon: itemForm.icon.trim() || null,
      moduleSlug: itemForm.moduleSlug.trim() || null,
      permissionCode: itemForm.permissionCode.trim() || null,
      featureFlag: itemForm.featureFlag.trim() || null,
      sortOrder: Number.isNaN(sortOrder) ? 0 : sortOrder,
      isVisible: itemForm.isVisible,
      isExternal: itemForm.isExternal,
      externalUrl: itemForm.externalUrl.trim() || null,
      status: itemForm.status,
    };

    setSaving(true);
    try {
      if (editingItemId) {
        await apiFetch(`/api/menu-items/${editingItemId}`, {
          method: "PUT",
          body: JSON.stringify({
            ...payload,
            version: editingItem?.version || 1,
          }),
        });
      } else {
        await apiFetch(`/api/menus/${selectedMenu.id}/items`, {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      await loadMenuDetails(selectedMenu);
      openCreateItem(itemForm.parentId);
    } catch (err: any) {
      alert(err.message || "Failed to save menu item");
    } finally {
      setSaving(false);
    }
  };

  const deleteItem = async (item: MenuItemRecord) => {
    const hasChildren = items.some((candidate) => candidate.parentId === item.id);
    if (hasChildren) {
      alert("Move or delete child menu items before deleting this parent item.");
      return;
    }

    if (!window.confirm(`Delete menu item "${item.title}"?`)) return;

    setSaving(true);
    try {
      await apiFetch(`/api/menu-items/${item.id}`, { method: "DELETE" });
      if (editingItemId === item.id) {
        openCreateItem();
      }
      if (selectedMenu) {
        await loadMenuDetails(selectedMenu);
      }
    } catch (err: any) {
      alert(err.message || "Failed to delete menu item");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-400">
        Loading menu builder...
      </div>
    );
  }

  return (
    <div className="space-y-6 relative">
      {saving && (
        <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-20 rounded-2xl">
          <div className="text-indigo-400 font-medium text-sm animate-pulse">Syncing menu builder...</div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        <div className="glass-panel p-6 rounded-2xl shadow-xl h-fit">
          <div className="flex items-center justify-between gap-3 mb-4 border-b border-white/5 pb-3">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Menus</h3>
            <button
              type="button"
              onClick={startNewMenu}
              className="p-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition cursor-pointer"
              title="Create menu"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1 custom-scrollbar">
            {menus.length === 0 && (
              <div className="rounded-xl border border-dashed border-white/10 p-4 text-center">
                <p className="text-sm font-semibold text-slate-300">No menus</p>
                <p className="text-xs text-slate-500 mt-1">Create a menu container first.</p>
              </div>
            )}
            {menus.map((menu) => (
              <button
                key={menu.id}
                type="button"
                onClick={() => selectMenu(menu.id)}
                className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                  selectedMenuId === menu.id
                    ? "bg-indigo-950/20 border-indigo-500/60"
                    : "bg-slate-950/30 border-white/5 hover:border-white/10"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-100 truncate">{menu.name}</span>
                  <span className="text-[9px] font-mono text-slate-500">v{menu.version}</span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] font-mono text-indigo-300 truncate">{menu.slug}</span>
                  <span className="text-[9px] font-mono text-slate-500">{menu.menuType}</span>
                </div>
              </button>
            ))}
          </div>
          <Pagination
            currentPage={menusPage}
            totalPages={menusTotalPages}
            onPageChange={setMenusPage}
            className="mt-4"
          />
        </div>

        <div className="glass-panel p-6 rounded-2xl shadow-xl xl:col-span-3">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 mb-5 border-b border-white/5 pb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
                {editingMenuId ? "Edit Menu Container" : "Create Menu Container"}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                A menu container groups the items rendered by your CMS or application sidebar.
              </p>
            </div>
            {selectedMenu && (
              <button
                type="button"
                onClick={deleteMenu}
                className="inline-flex items-center justify-center gap-2 border border-red-500/20 text-red-300 hover:bg-red-500/10 font-semibold text-xs px-4 py-2 rounded-xl cursor-pointer transition"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete Menu</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-6 gap-4">
            <div className="lg:col-span-2">
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">Name</label>
              <input
                value={menuForm.name}
                onChange={(event) => setMenuForm({ ...menuForm, name: event.target.value })}
                className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                placeholder="CMS Sidebar"
              />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">Slug</label>
              <input
                value={menuForm.slug}
                onChange={(event) => setMenuForm({ ...menuForm, slug: event.target.value })}
                className="glass-input w-full px-3 py-2 rounded-xl text-xs font-mono"
                placeholder="cms_sidebar"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">Type</label>
              <select
                value={menuForm.menuType}
                onChange={(event) => setMenuForm({ ...menuForm, menuType: event.target.value as MenuType })}
                className="glass-input w-full px-3 py-2 rounded-xl text-xs"
              >
                <option value="CMS">CMS</option>
                <option value="APPLICATION">Application</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">Status</label>
              <select
                value={menuForm.status}
                onChange={(event) => setMenuForm({ ...menuForm, status: event.target.value as MenuStatus })}
                className="glass-input w-full px-3 py-2 rounded-xl text-xs"
              >
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>

            <div className="lg:col-span-4">
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">Description</label>
              <input
                value={menuForm.description}
                onChange={(event) => setMenuForm({ ...menuForm, description: event.target.value })}
                className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                placeholder="Main CMS admin navigation"
              />
            </div>

            <label className="lg:col-span-2 flex items-center gap-3 rounded-xl border border-white/5 bg-slate-950/25 px-3 py-2 cursor-pointer">
              <input
                type="checkbox"
                checked={menuForm.isDefault}
                onChange={(event) => setMenuForm({ ...menuForm, isDefault: event.target.checked })}
                className="accent-indigo-500"
              />
              <span className="text-xs font-semibold text-slate-300">Default menu</span>
            </label>

            <div className="lg:col-span-6 flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={saveMenu}
                className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-4 py-2.5 rounded-xl cursor-pointer transition"
              >
                <Save className="w-4 h-4" />
                <span>{editingMenuId ? "Save Menu" : "Create Menu"}</span>
              </button>
              <button
                type="button"
                onClick={startNewMenu}
                className="inline-flex items-center justify-center gap-2 border border-white/10 text-slate-300 hover:text-white hover:bg-white/5 font-semibold text-xs px-4 py-2.5 rounded-xl cursor-pointer transition"
              >
                <X className="w-4 h-4" />
                <span>New Blank Menu</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        <div className="glass-panel p-6 rounded-2xl shadow-xl xl:col-span-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 border-b border-white/5 pb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Menu Items</h3>
              <p className="text-xs text-slate-500 mt-1">
                {selectedMenu ? `Editing ${selectedMenu.name}` : "Select or create a menu to add items."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => openCreateItem()}
              disabled={!selectedMenu}
              className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-semibold text-xs px-4 py-2 rounded-xl cursor-pointer disabled:cursor-not-allowed transition"
            >
              <Plus className="w-4 h-4" />
              <span>New Root Item</span>
            </button>
          </div>

          <MenuTree
            items={tree}
            activeId={editingItemId}
            onCreateChild={openCreateItem}
            onEdit={openEditItem}
            onDelete={deleteItem}
          />
        </div>

        <div className="glass-panel p-6 rounded-2xl shadow-xl xl:col-span-2 h-fit">
          <div className="flex items-start justify-between gap-4 mb-5 border-b border-white/5 pb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
                {editingItemId ? "Edit Menu Item" : "Create Menu Item"}
              </h3>
              <p className="text-xs text-slate-500 mt-1">Build links, nesting, visibility, and permission gating.</p>
            </div>
            {editingItemId && (
              <button
                type="button"
                onClick={() => openCreateItem()}
                className="p-2 rounded-lg text-slate-500 hover:text-slate-100 hover:bg-white/5 transition cursor-pointer"
                title="Clear item form"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">Title</label>
              <input
                value={itemForm.title}
                onChange={(event) => setItemForm({ ...itemForm, title: event.target.value })}
                className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                placeholder="Dashboard"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">Route</label>
              <input
                value={itemForm.route}
                onChange={(event) => setItemForm({ ...itemForm, route: event.target.value })}
                className="glass-input w-full px-3 py-2 rounded-xl text-xs font-mono"
                placeholder="/admin"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">Parent Item</label>
              <select
                value={itemForm.parentId}
                onChange={(event) => setItemForm({ ...itemForm, parentId: event.target.value })}
                className="glass-input w-full px-3 py-2 rounded-xl text-xs"
              >
                <option value="">Root item</option>
                {parentOptions.map((option) => (
                  <option key={option.id} value={option.id} disabled={blockedParentIds.has(option.id)}>
                    {"--".repeat(option.depth)} {option.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">Icon</label>
                <input
                  value={itemForm.icon}
                  onChange={(event) => setItemForm({ ...itemForm, icon: event.target.value })}
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                  placeholder="LayoutDashboard"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">Sort</label>
                <input
                  type="number"
                  value={itemForm.sortOrder}
                  onChange={(event) => setItemForm({ ...itemForm, sortOrder: event.target.value })}
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">Module Slug</label>
                <input
                  value={itemForm.moduleSlug}
                  onChange={(event) => setItemForm({ ...itemForm, moduleSlug: event.target.value })}
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs font-mono"
                  placeholder="users"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">Permission</label>
                <input
                  value={itemForm.permissionCode}
                  onChange={(event) => setItemForm({ ...itemForm, permissionCode: event.target.value })}
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs font-mono"
                  placeholder="users.read"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">Feature Flag</label>
              <input
                value={itemForm.featureFlag}
                onChange={(event) => setItemForm({ ...itemForm, featureFlag: event.target.value })}
                className="glass-input w-full px-3 py-2 rounded-xl text-xs font-mono"
                placeholder="enable_report_builder"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex items-center gap-3 rounded-xl border border-white/5 bg-slate-950/25 px-3 py-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={itemForm.isVisible}
                  onChange={(event) => setItemForm({ ...itemForm, isVisible: event.target.checked })}
                  className="accent-indigo-500"
                />
                <span className="text-xs font-semibold text-slate-300">Visible</span>
              </label>
              <label className="flex items-center gap-3 rounded-xl border border-white/5 bg-slate-950/25 px-3 py-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={itemForm.isExternal}
                  onChange={(event) => setItemForm({ ...itemForm, isExternal: event.target.checked })}
                  className="accent-indigo-500"
                />
                <span className="text-xs font-semibold text-slate-300">External</span>
              </label>
            </div>

            {itemForm.isExternal && (
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">External URL</label>
                <input
                  value={itemForm.externalUrl}
                  onChange={(event) => setItemForm({ ...itemForm, externalUrl: event.target.value })}
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs font-mono"
                  placeholder="https://example.com"
                />
              </div>
            )}

            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">Status</label>
              <select
                value={itemForm.status}
                onChange={(event) => setItemForm({ ...itemForm, status: event.target.value as MenuStatus })}
                className="glass-input w-full px-3 py-2 rounded-xl text-xs"
              >
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-white/5">
              <button
                type="button"
                onClick={saveItem}
                disabled={!selectedMenu}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-semibold text-xs px-4 py-2.5 rounded-xl cursor-pointer disabled:cursor-not-allowed transition"
              >
                <Save className="w-4 h-4" />
                <span>{editingItemId ? "Save Item" : "Create Item"}</span>
              </button>
              <button
                type="button"
                onClick={() => openCreateItem()}
                className="inline-flex items-center justify-center gap-2 border border-white/10 text-slate-300 hover:text-white hover:bg-white/5 font-semibold text-xs px-4 py-2.5 rounded-xl cursor-pointer transition"
              >
                <X className="w-4 h-4" />
                <span>Clear</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
