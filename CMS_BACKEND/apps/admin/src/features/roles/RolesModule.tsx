"use client";

import React, { useEffect, useState } from "react";
import { Plus, Check, CheckSquare, Square } from "lucide-react";
import { apiFetch } from "@/lib/api";

const RESOURCE_ORDER = [
  "content",
  "forms",
  "users",
  "roles",
  "permissions",
  "collections",
  "fields",
  "relationships",
  "validations",
  "schemabuilder",
  "navigation",
  "modules",
  "system",
  "featureflags",
  "audit",
  "activity"
];

export function RolesModule() {
  const [loading, setLoading] = useState(true);
  const [roles, setRoles] = useState<any[]>([]);
  const [permissions, setPermissions] = useState<any[]>([]);

  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [selectedRolePerms, setSelectedRolePerms] = useState<string[]>([]);

  const [showRoleModal, setShowRoleModal] = useState(false);
  const [roleForm, setRoleForm] = useState({ name: "", description: "" });

  const loadData = async () => {
    setLoading(true);
    try {
      const [rolesData, permsData] = await Promise.all([
        apiFetch("/api/roles"),
        apiFetch("/api/permissions")
      ]);
      const rolesList = rolesData.items || rolesData || [];
      setRoles(rolesList);
      setPermissions(permsData.items || permsData || []);

      if (rolesList.length > 0 && !selectedRoleId) {
        setSelectedRoleId(rolesList[0].id);
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const activeRole = roles.find((r) => r.id === selectedRoleId);
    if (activeRole && activeRole.rolePermissions) {
      const permNames = activeRole.rolePermissions.map((rp: any) => rp.permission?.name || rp.permissionId);
      setSelectedRolePerms(permNames);
    } else {
      setSelectedRolePerms([]);
    }
  }, [selectedRoleId, roles]);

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
      await loadData();
      alert("Access Role created successfully!");
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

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
      const mappedPermissionIds = selectedRolePerms
        .map(name => permissions.find(p => p.name === name)?.id)
        .filter(Boolean);

      await apiFetch(`/api/roles/${selectedRoleId}`, {
        method: "PUT",
        body: JSON.stringify({
          permissionIds: mappedPermissionIds,
          version: activeRole.version,
        }),
      });
      alert("Role permissions synchronized successfully!");
      await loadData();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getPermissionGroup = (resourceName: string) => {
    return permissions.filter((p) => p.resource === resourceName || p.name.split(".")[0] === resourceName);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative">
      {loading && (
        <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-10 rounded-2xl">
          <div className="text-indigo-400 font-medium text-sm animate-pulse">Syncing...</div>
        </div>
      )}

      {/* Roles List */}
      <div className="glass-panel p-6 rounded-2xl shadow-xl h-fit">
        <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-2">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Access Roles</h3>
          <button
            onClick={() => {
              setRoleForm({ name: "", description: "" });
              setShowRoleModal(true);
            }}
            className="p-1 px-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10px] font-semibold flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Role</span>
          </button>
        </div>
        <div className="space-y-3">
          {roles.map((role) => (
            <button
              key={role.id}
              onClick={() => setSelectedRoleId(role.id)}
              className={`w-full text-left p-4 rounded-xl border transition cursor-pointer ${selectedRoleId === role.id
                  ? "bg-indigo-950/20 border-indigo-500/60"
                  : "bg-slate-950/30 border-white/5 hover:border-white/10"
                }`}
            >
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-bold text-slate-100">{role.name}</span>
                <span className="text-[9px] font-mono text-slate-500">v{role.version}</span>
              </div>
              <p className="text-[10px] text-slate-400 leading-normal">{role.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Permission Matrix */}
      <div className="glass-panel p-6 rounded-2xl shadow-xl lg:col-span-2">
        <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
              Permissions Configuration
            </h3>
            <p className="text-[10px] text-slate-400 mt-1">
              Configure permissions for: <span className="font-bold text-indigo-400">
                {roles.find((r) => r.id === selectedRoleId)?.name}
              </span>
            </p>
          </div>
          <button
            onClick={saveRolePermissions}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-4 py-2 rounded-xl cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Apply Changes</span>
          </button>
        </div>

        {/* Group checklist */}
        <div className="space-y-6 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
          {Array.from(new Set(permissions.map((p) => p.resource || p.name.split(".")[0])))
            .sort((a: any, b: any) => {
              const idxA = RESOURCE_ORDER.indexOf(a);
              const idxB = RESOURCE_ORDER.indexOf(b);
              const valA = idxA === -1 ? 999 : idxA;
              const valB = idxB === -1 ? 999 : idxB;
              return valA - valB;
            })
            .map((resource: any) => (
              <div key={resource} className="border-b border-white/5 pb-4 last:border-b-0">
                <h4 className="text-xs font-bold uppercase tracking-widest text-indigo-400 mb-3">{resource}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {getPermissionGroup(resource).map((perm) => (
                    <div
                      key={perm.id}
                      onClick={() => togglePermission(perm.name)}
                      className="flex items-center gap-3 p-3 rounded-xl bg-slate-950/20 border border-white/5 hover:border-white/10 transition cursor-pointer select-none"
                    >
                      {selectedRolePerms.includes(perm.name) ? (
                        <CheckSquare className="w-4.5 h-4.5 text-indigo-400 shrink-0" />
                      ) : (
                        <Square className="w-4.5 h-4.5 text-slate-600 shrink-0" />
                      )}
                      <div>
                        <p className="text-xs font-semibold text-slate-200">{perm.name}</p>
                        <span className="text-[10px] text-slate-500">{perm.description}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
        </div>
      </div>

      {showRoleModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-panel w-full max-w-md p-6 rounded-2xl shadow-2xl relative">
            <h3 className="text-sm font-bold text-slate-200 mb-4 uppercase tracking-wider">
              Create New Role
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">Role Name</label>
                <input
                  type="text"
                  value={roleForm.name}
                  onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })}
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                  placeholder="e.g. Editor"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">Description</label>
                <textarea
                  value={roleForm.description}
                  onChange={(e) => setRoleForm({ ...roleForm, description: e.target.value })}
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs min-h-[80px]"
                  placeholder="Role description..."
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                <button
                  onClick={() => setShowRoleModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateRole}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition cursor-pointer"
                >
                  Create Role
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
