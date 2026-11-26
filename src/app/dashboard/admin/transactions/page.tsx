"use client";

import { useCallback, useEffect, useState } from "react";
import { BadgeDollarSign, Loader2 } from "lucide-react";
import { toast } from "sonner";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { API_URL, apiFetch, type ApiFetchOptions } from "@/lib/api";
import type { PaymentRecord } from "@/lib/types";

function apiPath(path: string): string {
  return /\/api\/?$/i.test(API_URL) ? path.replace(/^\/api(?=\/|$)/, "") : path;
}

function request<T>(path: string, options?: ApiFetchOptions): Promise<T> {
  return apiFetch<T>(apiPath(path), { ...options, auth: true });
}

function messageOf(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

function formatDate(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

function badgeStatus(status: string): string {
  if (status === "completed" || status === "paid") return "paid";
  if (status === "refunded") return "closed";
  return status || "pending";
}

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await request<{
        transactions?: PaymentRecord[];
        payments?: PaymentRecord[];
      }>("/api/admin/transactions");
      const list = data?.transactions ?? data?.payments;
      setTransactions(Array.isArray(list) ? list : []);
    } catch (errorValue) {
      const message = messageOf(errorValue, "Could not load transactions");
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

  const total = transactions
    .filter((item) => item.status === "completed" || item.status === "paid")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Transactions</h2>
          <p className="mt-1 text-sm text-slate-500">
            Payments recorded for course purchases and plans.
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3">
          <BadgeDollarSign className="h-5 w-5 text-emerald-600" />
          <div>
            <p className="text-xs font-semibold text-emerald-700">Total collected</p>
            <p className="text-lg font-extrabold text-emerald-800">${total.toFixed(2)}</p>
          </div>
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
      ) : transactions.length ? (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Course</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {transactions.map((item) => (
                <tr key={item._id} className="text-slate-600">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-800">
                      {item.userName || "Unknown customer"}
                    </p>
                    <p className="text-xs text-slate-400">{item.userEmail || "—"}</p>
                  </td>
                  <td className="px-5 py-4 text-xs">
                    {item.courseTitle || item.transactionId || "—"}
                  </td>
                  <td className="px-5 py-4 font-bold text-slate-800">
                    ${Number(item.amount || 0).toFixed(2)}{" "}
                    <span className="text-xs font-normal text-slate-400">
                      {item.currency?.toUpperCase() || "USD"}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={badgeStatus(item.status)} label={item.status} />
                  </td>
                  <td className="px-5 py-4 text-xs">{formatDate(item.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center">
          <p className="text-lg font-bold text-slate-800">
            {error ? "Transactions unavailable" : "No transactions yet"}
          </p>
          <p className="mt-2 text-sm text-slate-500">
            {error
              ? "Please reload the page or try again shortly."
              : "Payments will appear here once purchases are completed."}
          </p>
        </div>
      )}
    </div>
  );
}
