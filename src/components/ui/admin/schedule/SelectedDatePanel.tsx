"use client";

import React from "react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CalendarClock, Clock, Lock, MapPin, Plus, Trash2, Unlock } from "lucide-react";
import { DATE_STATUS_BADGE } from "./scheduleUtils";

interface SelectedDatePanelProps {
  selectedDate: Date;
  selectedDateKey: string;
  selectedDateBlock: any | null;
  selectedDateEvents: any[];
  effectiveCapacity: number;
  isLoading: boolean;
  onClearDateBlock: (blockId: string) => void;
  onOpenDateStatusDialog: () => void;
  onOpenAssignSheet: (event: any) => void;
  onRemoveAssignment: (assignmentId: string) => void;
}

export default function SelectedDatePanel({
  selectedDate,
  selectedDateKey,
  selectedDateBlock,
  selectedDateEvents,
  effectiveCapacity,
  isLoading,
  onClearDateBlock,
  onOpenDateStatusDialog,
  onOpenAssignSheet,
  onRemoveAssignment,
}: SelectedDatePanelProps) {
  return (
    <Card className="lg:col-span-7">
      <CardHeader className="border-b border-slate-100 pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-lg">
                {selectedDate.toLocaleDateString("en-US", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </CardTitle>
              {selectedDateBlock ? (
                <Badge
                  variant={
                    DATE_STATUS_BADGE[selectedDateBlock.status]?.variant || "warning"
                  }
                >
                  {DATE_STATUS_BADGE[selectedDateBlock.status]?.label ||
                    selectedDateBlock.status}
                </Badge>
              ) : (
                <Badge variant="success">Open for Bookings</Badge>
              )}
            </div>
            <CardDescription className="mt-1">
              Day Load:{" "}
              <strong className="text-[#172554]">
                {selectedDateEvents.length} / {effectiveCapacity}
              </strong>{" "}
              events scheduled
              {selectedDateBlock?.reason ? ` · Note: ${selectedDateBlock.reason}` : ""}
            </CardDescription>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {selectedDateBlock && (
              <button
                type="button"
                onClick={() => onClearDateBlock(selectedDateBlock.id)}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-600 transition cursor-pointer"
              >
                <Unlock className="w-3.5 h-3.5 text-emerald-600" />
                <span>Clear Rule</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenDateStatusDialog}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#172554] hover:bg-[#1e3a8a] text-white text-xs font-bold transition cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-[#F5B942]" />
              <span>Manage Date Status</span>
            </button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-5 space-y-4">
        {isLoading ? (
          <div className="py-12 text-center text-xs text-slate-400">
            Loading date schedule...
          </div>
        ) : selectedDateEvents.length === 0 ? (
          <div className="py-12 text-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 space-y-2">
            <CalendarClock className="w-9 h-9 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-[#172554]">
              No events scheduled on {selectedDateKey}
            </p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Select a highlighted date on the calendar to inspect booked events, assigned positions, and worker shifts.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {selectedDateEvents.map((ev: any) => (
              <div
                key={ev.id}
                className="p-4 rounded-2xl border border-slate-200/90 bg-slate-50/60 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-extrabold text-[#172554]">
                        {ev.title}
                      </h4>
                      <Badge variant="violet">
                        {ev.eventType?.name || "Event"}
                      </Badge>
                      <Badge
                        variant={
                          ev.status === "CONFIRMED" || ev.status === "COMPLETED"
                            ? "success"
                            : "warning"
                        }
                      >
                        {ev.status}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 mt-1">
                      {ev.venue && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#7C3AED]" />
                          {ev.venue}
                        </span>
                      )}
                      {ev.eventTime && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#7C3AED]" />
                          {ev.eventTime}
                        </span>
                      )}
                      <span>{ev.guestCount || 100} Guests</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenAssignSheet(ev)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold shadow-xs transition shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Assign Worker</span>
                  </button>
                </div>

                <div className="pt-2 border-t border-slate-200/80">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">
                    Assigned Crew &amp; Positions ({ev.staffAssignments?.length || 0})
                  </p>
                  {!ev.staffAssignments || ev.staffAssignments.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">
                      No workers assigned yet. Click &quot;Assign Worker&quot; to build the event crew.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {ev.staffAssignments.map((assign: any) => (
                        <div
                          key={assign.id}
                          className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-slate-200/80 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-extrabold text-[#172554] truncate">
                              {assign.staffMember?.name}
                            </p>
                            <p className="text-[11px] font-semibold text-[#7C3AED] truncate">
                              {assign.position}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              Pay: ৳{Number(assign.totalPayable || 0).toLocaleString()} ·{" "}
                              <span
                                className={
                                  assign.paymentStatus === "PAID"
                                    ? "text-emerald-600 font-bold"
                                    : "text-amber-600 font-bold"
                                }
                              >
                                {assign.paymentStatus}
                              </span>
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveAssignment(assign.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition shrink-0 cursor-pointer"
                            title="Remove worker"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
