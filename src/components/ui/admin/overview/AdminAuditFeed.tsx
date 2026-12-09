"use client";

import React from "react";
import { useGetAuditLogsAdminQuery } from "@/redux/features/settings/settingsApi";
import { ShieldCheck, Activity, Loader2 } from "lucide-react";

const ACTION_BADGE_COLORS: Record<string, string> = {
  PAYMENT_SUCCEEDED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  PAYMENT_REFUNDED: "bg-rose-50 text-rose-700 border-rose-200",
  EVENT_CANCELLED: "bg-amber-50 text-amber-800 border-amber-200",
  ADMIN_CREATED: "bg-purple-50 text-[#7C3AED] border-purple-200",
  USER_ROLE_UPDATED: "bg-indigo-50 text-indigo-700 border-indigo-200",
  COMPANY_INFO_UPDATED: "bg-sky-50 text-sky-700 border-sky-200",
  SERVICE_STOCK_UPDATED: "bg-pink-50 text-[#E2136E] border-pink-200",
};

export default function AdminAuditFeed() {
  const { data, isLoading } = useGetAuditLogsAdminQuery(12);
  const logs = data?.data || [];

  return (
    <div className="bg-white rounded-3xl border border-slate-200/85 p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-purple-50 border border-purple-200 text-[#7C3AED] flex items-center justify-center shrink-0">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[#172554]">
              Recent System &amp; Financial Audit Trail
            </h2>
            <p className="text-xs text-slate-500">
              Immutable security log of payments, admin creations, cancellations, stock edits &amp; SEO updates.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-extrabold text-emerald-700">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Live Audit Active</span>
        </span>
      </div>

      {isLoading ? (
        <div className="py-8 flex items-center justify-center gap-2 text-xs text-slate-400">
          <Loader2 className="w-4 h-4 animate-spin text-[#7C3AED]" />
          <span>Loading audit trail...</span>
        </div>
      ) : logs.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400">
          No recent audit events recorded yet. Actions like payments, stock overrides, and admin updates appear here automatically.
        </div>
      ) : (
        <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto pr-1">
          {logs.map((log: any) => (
            <div
              key={log.id}
              className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
            >
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span
                  className={`px-2 py-0.5 rounded-full border text-[10px] font-extrabold ${
                    ACTION_BADGE_COLORS[log.action] ||
                    "bg-slate-100 text-slate-700 border-slate-200"
                  }`}
                >
                  {log.action}
                </span>
                <span className="font-bold text-[#172554]">
                  {log.actor?.name || "Admin"}
                </span>
                <span className="text-[11px] text-slate-400">
                  ({log.actor?.role || "STAFF"}) &bull; {log.entity}
                </span>
              </div>
              <span className="text-[11px] font-mono text-slate-400 shrink-0 tabular-nums">
                {new Date(log.createdAt).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
