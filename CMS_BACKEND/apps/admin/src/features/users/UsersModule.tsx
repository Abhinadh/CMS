"use client";

import React, { useEffect, useState } from "react";
import { Search, Plus, Edit2, Trash2, Eye, EyeOff } from "lucide-react";
import { apiFetch } from "@/lib/api";

export function UsersModule() {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [userForm, setUserForm] = useState({ firstName: "", lastName: "", email: "", roles: [] as string[], status: "ACTIVE", password: "" });

  const loadData = async () => {
    setLoading(true);
    try {
      const [usersData, rolesData] = await Promise.all([
        apiFetch("/api/users"),
        apiFetch("/api/roles")
      ]);
      setUsers(usersData.items || usersData || []);
      setRoles(rolesData.items || rolesData || []);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAddUser = () => {
    setEditingUser(null);
    setShowPassword(false);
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
      await loadData();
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
        await loadData();
      } catch (err: any) {
        alert(err.message);
        setLoading(false);
      }
    }
  };

  return (
    <div className="glass-panel p-6 rounded-2xl shadow-xl relative">
      {loading && (
        <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-10 rounded-2xl">
          <div className="text-indigo-400 font-medium text-sm animate-pulse">Syncing...</div>
        </div>
      )}
      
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
                      {u.firstName?.[0] || ""}
                      {u.lastName?.[0] || ""}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-100">{u.firstName} {u.lastName}</p>
                      <span className="text-[10px] text-slate-500 font-mono">{u.email}</span>
                    </div>
                  </div>
                </td>
                <td className="py-4">
                  <div className="flex flex-wrap gap-1">
                    {u.userRoles?.length ? u.userRoles.map((ur: any, i: number) => (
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
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={userForm.password}
                      onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                      className="glass-input w-full px-3 py-2 rounded-xl text-xs pr-10"
                      placeholder="default password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-white cursor-pointer"
                      title={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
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

              <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                <button
                  onClick={() => setShowUserModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={saveUser}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition cursor-pointer"
                >
                  {editingUser ? "Save Changes" : "Create User"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
