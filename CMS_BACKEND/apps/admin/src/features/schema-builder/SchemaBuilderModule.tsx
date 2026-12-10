"use client";

import { useSchemaBuilderController } from "./useSchemaBuilderController";
import { SchemaWorkspace } from "./components/SchemaWorkspace";
import { SchemaModals } from "./components/SchemaModals";
import { useState, useEffect } from "react";
import {
  Users,
  Shield,
  Blocks,
  Plus,
  Edit2,
  Trash2,
  Check,
  AlertCircle,
  Lock,
  Mail,
  Search,
  CheckSquare,
  Square,
  Sliders,
  ToggleLeft,
  ToggleRight,
  Database,
  RefreshCw,
} from "lucide-react";

const CMS_NAME = process.env.NEXT_PUBLIC_CMS_NAME || "Core CMS";


interface ConfigCardProps {
  config: any;
  onSave: (key: string, val: string, desc: string) => Promise<void>;
}

function ConfigCard({ config, onSave }: ConfigCardProps) {
  const [val, setVal] = useState(config.value);

  useEffect(() => {
    setVal(config.value);
  }, [config.value]);

  return (
    <div className="p-4 rounded-xl bg-slate-950/30 border border-white/5 space-y-2">
      <div className="flex justify-between items-center">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
          {config.key.replace(/_/g, " ")}
        </label>
        <span className="text-[9px] font-mono text-slate-600">version {config.version}</span>
      </div>
      <p className="text-[10px] text-slate-500">{config.description}</p>
      
      <div className="flex gap-3 mt-2">
        {config.key === "allow_user_registration" ? (
          <select
            value={val}
            onChange={(e) => setVal(e.target.value)}
            className="glass-input w-full px-3 py-2 rounded-xl text-xs"
          >
            <option value="true" className="bg-slate-900">True</option>
            <option value="false" className="bg-slate-900">False</option>
          </select>
        ) : (
          <input
            type="text"
            value={val}
            onChange={(e) => setVal(e.target.value)}
            className="glass-input w-full px-3 py-2 rounded-xl text-xs"
          />
        )}
        <button
          onClick={() => onSave(config.key, val, config.description || "")}
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
        >
          Save
        </button>
      </div>
    </div>
  );
}

export function SchemaBuilderModule() {
  const controller = useSchemaBuilderController();
  return <SchemaBuilderView controller={controller} />;
}

function SchemaBuilderView({ controller }: { controller: ReturnType<typeof useSchemaBuilderController> }) {
  const {
    isLoggedIn,
    loginEmail,
    setLoginEmail,
    loginPassword,
    setLoginPassword,
    loginError,
    loading,
    users,
    roles,
    permissions,
    modules,
    featureFlags,
    systemConfigs,
    auditLogs,
    collections,
    allCollections,
    selectedContentColId,
    setSelectedContentColId,
    contentRecords,
    setShowContentModal,
    setEditingContentRecord,
    setContentFormState,
    showUserModal,
    setShowUserModal,
    editingUser,
    userForm,
    setUserForm,
    setShowRoleModal,
    setRoleForm,
    activeTab,
    selectedRoleId,
    setSelectedRoleId,
    selectedRolePerms,
    handleLogin,
    openAddUser,
    openEditUser,
    saveUser,
    deleteUser,
    togglePermission,
    saveRolePermissions,
    toggleModuleStatus,
    toggleFeatureFlag,
    handleSaveConfig,
    loadRelatedRecords,
    handleDeleteContentRecord,
    getPermissionGroup,
  } = controller;

  if (!isLoggedIn) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4">
        <div className="glass-panel w-full max-w-md p-8 rounded-2xl shadow-2xl relative overflow-hidden">
          <div className="absolute -top-12 -left-12 w-32 h-32 bg-indigo-600/25 rounded-full blur-2xl"></div>
          <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-purple-600/20 rounded-full blur-2xl"></div>

          <div className="flex flex-col items-center mb-8 relative z-10">
            <div className="p-3 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-2xl shadow-lg mb-4 text-white">
              <Blocks className="w-8 h-8 animate-pulse" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white">{CMS_NAME}</h1>
            <p className="text-sm text-slate-400 mt-2">Relational & Metadata-Driven Platform</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5 relative z-10">
            {loginError && (
              <div className="p-3 rounded-lg bg-red-950/40 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Email Address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  id="login-email"
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="glass-input w-full pl-10 pr-4 py-3 rounded-xl text-sm"
                  placeholder="admin@vista.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  id="login-password"
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="glass-input w-full pl-10 pr-4 py-3 rounded-xl text-sm"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              id="btn-login-submit"
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold py-3 rounded-xl transition duration-200 shadow-lg shadow-indigo-500/10 cursor-pointer disabled:opacity-55"
            >
              {loading ? "Authenticating..." : "Sign In to Console"}
            </button>
          </form>

          <div className="text-center mt-6 text-xs text-slate-500 relative z-10 border-t border-white/5 pt-4">
            <span className="bg-slate-900 px-2 py-1 rounded text-[10px] uppercase font-mono text-indigo-400 border border-indigo-500/10">Active Org Connection</span>
          </div>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row relative">
      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50">
          <div className="flex flex-col items-center gap-3">
            <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin" />
            <span className="text-xs text-slate-300 font-medium">Syncing database changes...</span>
          </div>
        </div>
      )}


      {/* --- Main Contents Panel --- */}
      <main className="flex-1 flex flex-col min-w-0 z-10 relative">

        {/* Dynamic Panels */}
        <div className="flex-1 p-6 overflow-y-auto">
          {/* TAB 1: OVERVIEW */}
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="glass-panel p-5 rounded-2xl shadow-xl flex items-center gap-4">
                  <div className="p-3.5 bg-indigo-500/10 rounded-xl text-indigo-400 border border-indigo-500/20">
                    <Users className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 font-medium">System Users</span>
                    <h3 className="text-2xl font-bold text-white mt-1">{users.length}</h3>
                  </div>
                </div>

                <div className="glass-panel p-5 rounded-2xl shadow-xl flex items-center gap-4">
                  <div className="p-3.5 bg-purple-500/10 rounded-xl text-purple-400 border border-purple-500/20">
                    <Shield className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 font-medium">Access Roles</span>
                    <h3 className="text-2xl font-bold text-white mt-1">{roles.length}</h3>
                  </div>
                </div>

                <div className="glass-panel p-5 rounded-2xl shadow-xl flex items-center gap-4">
                  <div className="p-3.5 bg-pink-500/10 rounded-xl text-pink-400 border border-pink-500/20">
                    <Blocks className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 font-medium">Dynamic Collections</span>
                    <h3 className="text-2xl font-bold text-white mt-1">{collections.length}</h3>
                  </div>
                </div>

                <div className="glass-panel p-5 rounded-2xl shadow-xl flex items-center gap-4">
                  <div className="p-3.5 bg-emerald-500/10 rounded-xl text-emerald-400 border border-emerald-500/20">
                    <Sliders className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 font-medium">Feature Flags</span>
                    <h3 className="text-2xl font-bold text-white mt-1">
                      {featureFlags.filter((f) => f.isEnabled).length} / {featureFlags.length}
                    </h3>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Active Modules Table */}
                <div className="glass-panel p-6 rounded-2xl shadow-xl">
                  <h3 className="text-sm font-bold text-slate-200 mb-4 uppercase tracking-wider">CMS Module Core Setup</h3>
                  <div className="space-y-3">
                    {modules.map((m) => (
                      <div key={m.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-950/30 border border-white/5">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-indigo-500/5 border border-indigo-500/10 rounded-lg text-indigo-400 text-xs font-semibold">
                            {m.slug.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-slate-200">{m.name}</p>
                            <span className="text-[9px] font-mono text-slate-500">slug: {m.slug}</span>
                          </div>
                        </div>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold font-mono ${
                          m.status === "ACTIVE"
                            ? "bg-emerald-950/40 border border-emerald-500/20 text-emerald-400"
                            : "bg-slate-900 border border-white/5 text-slate-500"
                        }`}>
                          {m.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Feature Toggles */}
                <div className="glass-panel p-6 rounded-2xl shadow-xl flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-200 mb-4 uppercase tracking-wider">Infrastructure Flags</h3>
                    <div className="space-y-4">
                      {featureFlags.map((flag) => (
                        <div key={flag.id} className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950/30 border border-white/5">
                          <div>
                            <p className="text-xs font-bold text-slate-200">{flag.key}</p>
                            <p className="text-[10px] text-slate-500 mt-1">{flag.description}</p>
                          </div>
                          <button
                            onClick={() => toggleFeatureFlag(flag.id, flag.isEnabled, flag.key, flag.version)}
                            className="text-slate-400 hover:text-white transition cursor-pointer"
                          >
                            {flag.isEnabled ? (
                              <ToggleRight className="w-8 h-8 text-indigo-400" />
                            ) : (
                              <ToggleLeft className="w-8 h-8 text-slate-600" />
                            )}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: USER MANAGEMENT */}
          {activeTab === "users" && (
            <div className="glass-panel p-6 rounded-2xl shadow-xl">
              <div className="flex items-center justify-between mb-6">
                <div className="relative w-72">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                    <Search className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    className="glass-input w-full pl-9 pr-4 py-2 rounded-xl text-xs"
                    placeholder="Filter users..."
                  />
                </div>
                <button
                  id="btn-add-user"
                  onClick={openAddUser}
                  className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-4 py-2.5 rounded-xl cursor-pointer shadow-lg shadow-indigo-500/10"
                >
                  <Plus className="w-4 h-4" />
                  <span>Register User</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/5 text-slate-400 text-xs uppercase tracking-wider">
                      <th className="pb-3 font-semibold">User Details</th>
                      <th className="pb-3 font-semibold">Assigned Roles</th>
                      <th className="pb-3 font-semibold">Status</th>
                      <th className="pb-3 font-semibold">Version</th>
                      <th className="pb-3 font-semibold">Registered</th>
                      <th className="pb-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-slate-300 text-xs">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-white/[0.02] transition">
                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/25 flex items-center justify-center font-bold text-indigo-300 text-xs">
                              {u.firstName[0]}
                              {u.lastName[0]}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-100">{u.firstName} {u.lastName}</p>
                              <span className="text-[10px] text-slate-500 font-mono">{u.email}</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-4">
                          <div className="flex flex-wrap gap-1">
                            {u.userRoles ? u.userRoles.map((ur: any, i: number) => (
                              <span key={i} className="px-2 py-0.5 rounded bg-indigo-950/50 border border-indigo-500/20 text-indigo-300 text-[10px] font-mono">
                                {ur.role?.name || ur.roleId}
                              </span>
                            )) : (
                              <span className="text-slate-500">None</span>
                            )}
                          </div>
                        </td>
                        <td className="py-4">
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold font-mono ${
                            u.status === "ACTIVE"
                              ? "bg-emerald-950/40 border border-emerald-500/20 text-emerald-400"
                              : "bg-red-950/40 border border-red-500/20 text-red-400"
                          }`}>
                            {u.status}
                          </span>
                        </td>
                        <td className="py-4 font-mono text-slate-400">{u.version}</td>
                        <td className="py-4 text-slate-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                        <td className="py-4 text-right">
                          <div className="flex justify-end gap-1.5">
                            <button
                              onClick={() => openEditUser(u)}
                              className="p-1.5 rounded-lg bg-white/5 border border-white/5 hover:border-indigo-500/30 hover:bg-indigo-500/10 text-slate-400 hover:text-indigo-400 cursor-pointer"
                              title="Edit User"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => deleteUser(u.id)}
                              className="p-1.5 rounded-lg bg-white/5 border border-white/5 hover:border-red-500/30 hover:bg-red-500/10 text-slate-400 hover:text-red-400 cursor-pointer"
                              title="Soft Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* User Modal */}
              {showUserModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                  <div className="glass-panel w-full max-w-md p-6 rounded-2xl shadow-2xl relative">
                    <h3 className="text-sm font-bold text-slate-200 mb-4 uppercase tracking-wider">
                      {editingUser ? "Edit User Account" : "Register User Account"}
                    </h3>

                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">First Name</label>
                          <input
                            type="text"
                            value={userForm.firstName}
                            onChange={(e) => setUserForm({ ...userForm, firstName: e.target.value })}
                            className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                            placeholder="John"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">Last Name</label>
                          <input
                            type="text"
                            value={userForm.lastName}
                            onChange={(e) => setUserForm({ ...userForm, lastName: e.target.value })}
                            className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                            placeholder="Doe"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">Email Address</label>
                        <input
                          type="email"
                          value={userForm.email}
                          onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                          className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                          placeholder="john.doe@vista.com"
                        />
                      </div>

                      {!editingUser && (
                        <div>
                          <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">Password</label>
                          <input
                            type="text"
                            value={userForm.password}
                            onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                            className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                            placeholder="default password"
                          />
                        </div>
                      )}

                      <div>
                        <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">System Role</label>
                        <select
                          value={userForm.roles[0] || ""}
                          onChange={(e) => setUserForm({ ...userForm, roles: e.target.value ? [e.target.value] : [] })}
                          className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                        >
                          <option value="" className="bg-slate-900 text-slate-200">
                            No role
                          </option>
                          {roles.map((r) => (
                            <option key={r.id} value={r.id} className="bg-slate-900 text-slate-200">
                              {r.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">Status</label>
                        <select
                          value={userForm.status}
                          onChange={(e) => setUserForm({ ...userForm, status: e.target.value })}
                          className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                        >
                          <option value="ACTIVE" className="bg-slate-900 text-slate-200">ACTIVE</option>
                          <option value="INACTIVE" className="bg-slate-900 text-slate-200">INACTIVE</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex justify-end gap-3 mt-6 border-t border-white/5 pt-4">
                      <button
                        onClick={() => setShowUserModal(false)}
                        className="px-4 py-2 border border-white/5 hover:border-white/10 rounded-xl text-xs text-slate-400 hover:text-slate-200 transition cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={saveUser}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs text-white transition font-semibold cursor-pointer"
                      >
                        Save Account
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ROLE PERMISSIONS MATRIX */}
          {activeTab === "roles" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
                      className={`w-full text-left p-4 rounded-xl border transition cursor-pointer ${
                        selectedRoleId === role.id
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
                <div className="space-y-6 max-h-[500px] overflow-y-auto pr-2">
                  {Array.from(new Set(permissions.map((p) => p.resource || p.name.split(".")[0]))).map((resource: any) => (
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
            </div>
          )}
          <SchemaWorkspace controller={controller} />
          {/* TAB: DYNAMIC CONTENT MANAGER */}
          {activeTab === "content-manager" && (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Active collections list */}
              <div className="glass-panel p-6 rounded-2xl shadow-xl h-fit lg:col-span-1">
                <h3 className="text-sm font-bold text-slate-200 mb-4 uppercase tracking-wider">Content Tables</h3>
                <div className="space-y-2">
                  {allCollections.filter(c => c.status === "ACTIVE").length === 0 ? (
                    <p className="text-xs text-slate-500 text-center py-4">No active PostgreSQL tables found. Build a table schema first.</p>
                  ) : (
                    allCollections.filter(c => c.status === "ACTIVE").map((col) => (
                      <button
                        key={col.id}
                        onClick={() => setSelectedContentColId(col.id)}
                        className={`w-full flex items-center gap-3 p-3 rounded-xl border transition text-left cursor-pointer ${
                          selectedContentColId === col.id
                            ? "bg-indigo-950/25 border-indigo-500/50 text-indigo-300 font-bold"
                            : "bg-slate-950/30 border-white/5 hover:border-white/10 text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        <Database className="w-4 h-4 shrink-0" />
                        <span className="truncate">{col.name}</span>
                      </button>
                    ))
                  )}
                </div>
              </div>

              {/* Records list table */}
              <div className="glass-panel p-6 rounded-2xl shadow-xl lg:col-span-3 space-y-4">
                {(() => {
                  const activeCol = collections.find(c => c.id === selectedContentColId);
                  if (!activeCol) {
                    return (
                      <div className="flex flex-col items-center justify-center py-20 text-slate-500">
                        <Database className="w-12 h-12 text-slate-700 mb-3 animate-pulse" />
                        <p className="text-xs">Select an active collection table to edit dynamic rows.</p>
                      </div>
                    );
                  }

                  return (
                    <>
                      <div className="flex items-center justify-between border-b border-white/5 pb-4">
                        <div>
                          <h2 className="text-base font-bold text-slate-200">{activeCol.name} Records</h2>
                          <p className="text-[10px] text-slate-400 mt-1">Manage physical rows inside table "{activeCol.tableName}"</p>
                        </div>
                        <button
                          onClick={async () => {
                            setEditingContentRecord(null);
                            const initialForm: any = {};
                            activeCol.fields?.forEach((f: any) => {
                              initialForm[f.fieldName] = f.fieldType === "BOOLEAN" ? false : "";
                            });
                            setContentFormState(initialForm);
                            await loadRelatedRecords(activeCol);
                            setShowContentModal(true);
                          }}
                          className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-4 py-2 rounded-xl cursor-pointer shadow-lg shadow-indigo-500/15"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Add Record</span>
                        </button>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-[11px] border-collapse font-sans">
                          <thead>
                            <tr className="border-b border-white/5 text-slate-500 text-[10px] uppercase font-bold">
                              <th className="pb-3">ID</th>
                              {activeCol.fields?.map((f: any) => (
                                <th key={f.id} className="pb-3">{f.displayName}</th>
                              ))}
                              <th className="pb-3 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5 text-slate-300">
                            {contentRecords.length === 0 ? (
                              <tr>
                                <td colSpan={(activeCol.fields?.length || 0) + 2} className="py-6 text-center text-slate-500">
                                  No database rows found. Click Add Record to create one.
                                </td>
                              </tr>
                            ) : (
                              contentRecords.map((row) => (
                                <tr key={row.id} className="hover:bg-white/[0.01]">
                                  <td className="py-3 font-mono text-slate-500 text-[10px] max-w-[100px] truncate" title={row.id}>
                                    {row.id}
                                  </td>
                                  {activeCol.fields?.map((f: any) => {
                                    const val = row[f.fieldName];
                                    let displayVal = val === null || val === undefined ? "" : String(val);
                                    if (f.fieldType === "BOOLEAN") {
                                      displayVal = val ? "True" : "False";
                                    } else if (f.fieldType === "JSON") {
                                      displayVal = typeof val === "object" ? JSON.stringify(val) : String(val);
                                    }
                                    return (
                                      <td key={f.id} className="py-3 max-w-[150px] truncate" title={displayVal}>
                                        {displayVal}
                                      </td>
                                    );
                                  })}
                                  <td className="py-3 text-right">
                                    <div className="flex justify-end gap-1.5">
                                      <button
                                        onClick={async () => {
                                          setEditingContentRecord(row);
                                          const form: any = {};
                                          activeCol.fields?.forEach((f: any) => {
                                            form[f.fieldName] = row[f.fieldName] ?? "";
                                          });
                                          // Also pre-populate FK fields from row columns (e.g. author_id)
                                          activeCol.sourceRelationships?.forEach((rel: any) => {
                                            const fkCol = `${rel.relationName}_id`;
                                            if (row[fkCol] !== undefined) {
                                              form[rel.relationName] = row[fkCol];
                                            }
                                          });
                                          setContentFormState(form);
                                          await loadRelatedRecords(activeCol);
                                          setShowContentModal(true);
                                        }}
                                        className="p-1 rounded bg-white/5 border border-white/5 hover:border-indigo-500/20 text-slate-400 hover:text-indigo-400 cursor-pointer"
                                        title="Edit Row"
                                      >
                                        <Edit2 className="w-3 h-3" />
                                      </button>
                                      <button
                                        onClick={() => handleDeleteContentRecord(row.id)}
                                        className="p-1 rounded bg-white/5 border border-white/5 hover:border-red-500/20 text-slate-400 hover:text-red-400 cursor-pointer"
                                        title="Delete Row"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>
          )}

          {/* TAB 5: CMS MODULES SETTINGS */}
          {activeTab === "modules" && (
            <div className="glass-panel p-6 rounded-2xl shadow-xl">
              <h3 className="text-sm font-bold text-slate-200 mb-6 uppercase tracking-wider">CMS Module Configuration Registry</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {modules.map((m) => (
                  <div key={m.id} className="glass-panel p-5 rounded-2xl relative overflow-hidden">
                    <div className="flex items-start justify-between mb-4">
                      <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400">
                        <Blocks className="w-6 h-6" />
                      </div>
                      <span className={`text-[9px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
                        m.status === "ACTIVE"
                          ? "bg-emerald-950/50 border border-emerald-500/20 text-emerald-400"
                          : "bg-slate-900 border border-white/5 text-slate-400"
                      }`}>
                        {m.status}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-100 font-sans">{m.name}</h4>
                    <span className="text-[9px] font-mono text-slate-500 mt-1 block">slug: {m.slug}</span>
                    <p className="text-xs text-slate-400 mt-3 leading-relaxed min-h-[48px]">{m.description}</p>

                    <div className="border-t border-white/5 pt-4 mt-4 flex items-center justify-between">
                      <span className="text-[10px] font-mono text-slate-500">v{m.version}</span>
                      
                      <button
                        onClick={() => toggleModuleStatus(m.id, m.status)}
                        className={`text-xs px-3.5 py-1.5 rounded-lg border font-semibold transition cursor-pointer ${
                          m.status === "ACTIVE"
                            ? "bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20"
                            : "bg-indigo-600 border-indigo-500 text-white hover:bg-indigo-500"
                        }`}
                      >
                        {m.status === "ACTIVE" ? "Deactivate" : "Activate"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: GLOBAL SYSTEM CONFIG */}
          {activeTab === "system" && (
            <div className="glass-panel p-6 rounded-2xl shadow-xl max-w-2xl">
              <h3 className="text-sm font-bold text-slate-200 mb-6 uppercase tracking-wider">Global Configuration Profiles</h3>
              
              <div className="space-y-5">
                {systemConfigs.map((config) => (
                  <ConfigCard key={config.id} config={config} onSave={handleSaveConfig} />
                ))}
              </div>
            </div>
          )}

          {/* TAB 7: AUDIT TRAIL LOGS */}
          {activeTab === "audit" && (
            <div className="glass-panel p-6 rounded-2xl shadow-xl">
              <h3 className="text-sm font-bold text-slate-200 mb-6 uppercase tracking-wider">System Audit Trail logs</h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/5 text-slate-400 text-xs uppercase tracking-wider">
                      <th className="pb-3 font-semibold">User Actor</th>
                      <th className="pb-3 font-semibold">Operation Action</th>
                      <th className="pb-3 font-semibold">Target Entity</th>
                      <th className="pb-3 font-semibold">IP Address</th>
                      <th className="pb-3 font-semibold">Timestamp</th>
                      <th className="pb-3 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-slate-300 text-xs font-mono">
                    {auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-white/[0.02] transition text-[11px]">
                        <td className="py-3 text-slate-200 font-semibold">{log.user?.email || log.userId || "System"}</td>
                        <td className="py-3">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold border ${
                            log.action.includes("CREATE")
                              ? "bg-emerald-950/40 border-emerald-500/20 text-emerald-400"
                              : log.action.includes("UPDATE") || log.action.includes("SYNC")
                              ? "bg-amber-950/40 border-amber-500/20 text-amber-400"
                              : log.action.includes("DELETE")
                              ? "bg-red-950/40 border-red-500/20 text-red-400"
                              : "bg-indigo-950/40 border-indigo-500/20 text-indigo-400"
                          }`}>
                            {log.action}
                          </span>
                        </td>
                        <td className="py-3 text-slate-400">
                          {log.entityName} {log.entityId && `(${log.entityId.substring(0, 8)})`}
                        </td>
                        <td className="py-3 text-slate-500">{log.ipAddress}</td>
                        <td className="py-3 text-slate-500 font-sans">{new Date(log.createdAt).toLocaleString()}</td>
                        <td className="py-3 text-right">
                          <button
                            onClick={() => {
                              const changes = [];
                              if (log.oldValues) {
                                changes.push(`Old Values: ${log.oldValues}`);
                              }
                              if (log.newValues) {
                                changes.push(`New Values: ${log.newValues}`);
                              }
                              alert(changes.length > 0 ? changes.join("\n\n") : "No value modifications logged");
                            }}
                            className="p-1 px-2.5 rounded bg-white/5 border border-white/5 hover:border-indigo-500/30 text-slate-400 hover:text-indigo-300 font-sans text-[10px] cursor-pointer"
                          >
                            Inspect
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>

          <SchemaModals controller={controller} />
    </div>
  );
}
