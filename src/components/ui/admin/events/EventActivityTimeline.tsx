"use client";

import React from "react";
import { History, Clock } from "lucide-react";
import { useGetAuditLogsAdminQuery } from "@/redux/features/settings/settingsApi";

interface EventActivityTimelineProps {
  eventId: string;
}

export default function EventActivityTimeline({ eventId }: EventActivityTimelineProps) {
  const { data, isLoading } = useGetAuditLogsAdminQuery(
    { limit: 15, entity: "Event", entityId: eventId },
    { skip: !eventId }
  );

  const logs = data?.data || [];

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-3">
      <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#172554]">
        <History className="w-4 h-4 text-[#7C3AED]" />
        <span>Event Activity Timeline</span>
      </div>

      {isLoading ? (
        <p className="text-[11px] text-slate-400">Loading activity logs...</p>
      ) : logs.length === 0 ? (
        <p className="text-[11px] text-slate-400">No recorded audit events yet for this booking.</p>
      ) : (
        <ol className="space-y-2.5 border-l-2 border-purple-200 pl-3.5">
          {logs.map((log: any) => (
            <li key={log.id} className="relative text-xs">
              <span className="w-2 h-2 rounded-full bg-[#7C3AED] absolute -left-[19px] top-1.5" />
              <div className="font-bold text-[#172554]">
                {String(log.action || "").replace(/_/g, " ")}
              </div>
              <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                <span>By {log.actor?.name || "System"}</span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
