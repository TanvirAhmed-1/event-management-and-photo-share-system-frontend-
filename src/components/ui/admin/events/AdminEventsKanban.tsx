"use client";

import React from "react";
import { Calendar, Users, Wallet, Eye } from "lucide-react";

interface AdminEventsKanbanProps {
  events: any[];
  onInspect: (event: any) => void;
}

const COLUMNS = [
  { key: "PENDING", title: "Draft & Booking", tone: "border-t-amber-400" },
  { key: "ADVANCE_PAID", title: "Advance Paid (30%+)", tone: "border-t-[#7C3AED]" },
  { key: "PRE_EVENT_PAID", title: "Pre-Event Ready (80%+)", tone: "border-t-sky-500" },
  { key: "COMPLETED", title: "Completed", tone: "border-t-emerald-500" },
];

function classifyEvent(ev: any): string {
  if (ev.status === "COMPLETED") return "COMPLETED";
  const total = Number(ev.budget?.grandTotal || 0);
  const paid = Number(ev.budget?.paid || 0);
  const pct = total > 0 ? Math.round((paid / total) * 100) : 0;
  if (pct >= 80) return "PRE_EVENT_PAID";
  if (pct >= 30 || ev.status === "CONFIRMED") return "ADVANCE_PAID";
  return "PENDING";
}

export default function AdminEventsKanban({
  events,
  onInspect,
}: AdminEventsKanbanProps) {
  const activeEvents = events.filter((e) => e.status !== "CANCELLED");

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
      {COLUMNS.map((col) => {
        const items = activeEvents.filter((ev) => classifyEvent(ev) === col.key);
        return (
          <div
            key={col.key}
            className={`bg-slate-50 rounded-2xl border border-slate-200/80 border-t-4 ${col.tone} p-3.5 space-y-3`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#172554]">
                {col.title}
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] font-extrabold text-slate-600">
                {items.length}
              </span>
            </div>

            <div className="space-y-2.5 max-h-[65vh] overflow-y-auto pr-0.5">
              {items.length === 0 ? (
                <div className="p-4 rounded-xl bg-white/70 border border-dashed border-slate-200 text-center text-[11px] text-slate-400">
                  No events in stage
                </div>
              ) : (
                items.map((ev) => {
                  const total = Number(ev.budget?.grandTotal || 0);
                  const paid = Number(ev.budget?.paid || 0);
                  const due = Math.max(0, total - paid);
                  return (
                    <div
                      key={ev.id}
                      onClick={() => onInspect(ev)}
                      className="bg-white rounded-xl border border-slate-200/80 p-3.5 shadow-2xs hover:shadow-md hover:border-purple-200 transition cursor-pointer space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-xs font-extrabold text-[#172554] line-clamp-1">
                          {ev.title}
                        </h4>
                        <Eye className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-500">
                        {ev.eventDate && (
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-[#7C3AED]" />
                            {new Date(ev.eventDate).toLocaleDateString()}
                          </span>
                        )}
                        {ev.guestCount && (
                          <span className="inline-flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {ev.guestCount}
                          </span>
                        )}
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                        <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                          <Wallet className="w-3 h-3" />
                          ৳{paid.toLocaleString()}
                        </span>
                        <span className="font-bold text-rose-600">
                          Due ৳{due.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
