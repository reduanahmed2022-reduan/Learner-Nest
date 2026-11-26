"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Search } from "lucide-react";
import { toast } from "sonner";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { API_URL, apiFetch, type ApiFetchOptions } from "@/lib/api";
import type { AuthUser, UserRole } from "@/lib/types";

function apiPath(path: string): string {
  return /\/api\/?$/i.test(API_URL) ? path.replace(/^\/api(?=\/|$)/, "") : path;
}

function request<T>(path: string, options?: ApiFetchOptions): Promise<T> {
  return apiFetch<T>(apiPath(path), { ...options, auth: true });
}

function messageOf(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

type AdminUser = AuthUser & { _id?: string; createdAt?: string };

function idOf(user: AdminUser): string {
  return user._id || user.id;
}

function formatDate(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await request<{ users?: AdminUser[] }>("/api/admin/users");
      const list = data?.users;
      setUsers(Array.isArray(list) ? list : []);
    } catch (errorValue) {
      const message = messageOf(errorValue, "Could not load users");
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => {
      void load();
    });
  }, [load]);

  const handleRole = async (user: AdminUser, role: "student" | "instructor") => {
    const id = idOf(user);
    setBusyId(id);

    try {
      const data = await request<{
        message?: string;
        user?: { role?: UserRole };
      }>(`/api/admin/users/${id}/role`, {
        method: "PATCH",
        body: { role },
      });
      const updatedRole = data?.user?.role || role;
      setUsers((items) =>
        items.map((item) =>
          idOf(item) === id ? { ...item, role: updatedRole } : item
        )
      );
      toast.success(data?.message || `Role updated to ${updatedRole}`);
    } catch (errorValue) {
      toast.error(messageOf(errorValue, "Could not update role"));
    } finally {
      setBusyId(null);
    }
  };

  const filtered = users.filter((user) =>
    `${user.name || ""} ${user.email || ""}`
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">User Management</h2>
          <p className="mt-1 text-sm text-slate-500">
            {error
              ? "Account list unavailable."
              : `${users.length} registered accounts. Change roles with one click.`}
          </p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search users…"
            aria-label="Search users"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-4 text-sm outline-none focus:border-indigo-500 sm:w-64"
          />
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </p>
      )}

      {loading ? (
        <div className="flex h-64 items-center justify-center rounded-2xl border border-slate-200 bg-white">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-5 py-3">User</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Plan</th>
                <th className="px-5 py-3">Joined</th>
                <th className="px-5 py-3">Change role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((user) => (
                <tr key={idOf(user)} className="text-slate-600">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-800">{user.name}</p>
                    <p className="text-xs text-slate-400">{user.email}</p>
                  </td>
                  <td className="px-5 py-4"><StatusBadge status={user.role} /></td>
                  <td className="px-5 py-4">
                    <StatusBadge status={user.plan || "free"} />
                  </td>
                  <td className="px-5 py-4 text-xs">{formatDate(user.createdAt)}</td>
                  <td className="px-5 py-4">
                    {user.role === "admin" ? (
                      <span className="text-xs text-slate-400">Protected</span>
                    ) : (
                      <div className="flex gap-2">
                        {(["student", "instructor"] as const).map((role) => (
                          <button
                            key={role}
                            type="button"
                            disabled={user.role === role || busyId === idOf(user)}
                            onClick={() => void handleRole(user, role)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-bold capitalize transition disabled:cursor-not-allowed disabled:opacity-40 ${
                              user.role === role
                                ? "bg-indigo-600 text-white"
                                : "border border-slate-200 text-slate-600 hover:border-indigo-400 hover:text-indigo-600"
                            }`}
                          >
                            {role}
                          </button>
                        ))}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!filtered.length && (
            <p aria-live="polite" className="p-10 text-center text-sm text-slate-500">
              {error ? "User list is unavailable right now." : "No users match your search."}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
