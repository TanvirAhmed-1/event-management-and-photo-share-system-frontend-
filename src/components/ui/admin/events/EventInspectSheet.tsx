"use client";

import React from "react";
import Link from "next/link";
import {
  Check,
  X,
  Pencil,
  Mail,
  Phone,
  Building2,
  Receipt,
  Wallet,
  CalendarClock,
  TrendingUp,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import EventInspectSelections from "./EventInspectSelections";
import EventInspectGuestSummary from "./EventInspectGuestSummary";
import EventActivityTimeline from "./EventActivityTimeline";
import {
  EventStatusDecision,
  getEventDateKey,
  getStatusBadgeClass,
  isPackageBooking,
} from "./eventAdminUtils";

interface EventInspectSheetProps {
  inspectEvent: any | null;
  onClose: () => void;
  onEdit: (event: any) => void;
  onCollectPayment?: (event: any) => void;
  onStatusDecision: (event: any, status: EventStatusDecision) => void;
  isUpdatingStatus: boolean;
}

export default function EventInspectSheet({
  inspectEvent,
  onClose,
  onEdit,
  onCollectPayment,
  onStatusDecision,
  isUpdatingStatus,
}: EventInspectSheetProps) {
  const grandTotal = Number(inspectEvent?.budget?.grandTotal || 0);
  const paid = Number(inspectEvent?.budget?.paid || 0);
  const due = Math.max(0, grandTotal - paid);
  const paidPct =
    grandTotal > 0 ? Math.min(100, Math.round((paid / grandTotal) * 100)) : 0;

  return (
    <Dialog open={Boolean(inspectEvent)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        onClose={onClose}
        className="max-w-3xl h-[88vh] max-h-[88vh] flex flex-col overflow-hidden p-0 sm:p-0"
      >
        <DialogHeader className="px-6 pt-5 pb-3 border-b border-slate-100 shrink-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-[#7C3AED] text-[10px] font-extrabold">
              {isPackageBooking(inspectEvent)
                ? `PACKAGE: ${inspectEvent?.eventPackage?.name || "Curated"}`
                : "CUSTOM PACKAGE BUILD"}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-mono font-bold">
              {inspectEvent?.eventNo || inspectEvent?.id?.slice(0, 8)}
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${getStatusBadgeClass(
                inspectEvent?.status
              )}`}
            >
              {inspectEvent?.status || "DRAFT"}
            </span>
          </div>
          <DialogTitle className="text-lg font-extrabold text-[#172554]">
            {inspectEvent?.title}
          </DialogTitle>
          <DialogDescription>
            360° operational view: host contact, schedule, itemized services &amp; food, and installment settlement.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
          {inspectEvent && (
            <div className="p-5 sm:p-6 pb-8 space-y-5">
              {/* Host & Event Metadata Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    Host / Organizer Contact
                  </div>
                  <div className="text-sm font-extrabold text-[#172554]">
                    {inspectEvent.user?.name || "Host User"}
                  </div>
                  <div className="space-y-1 text-xs text-slate-600">
                    <p className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-[#7C3AED]" />
                      <span>{inspectEvent.user?.email || "—"}</span>
                    </p>
                    {inspectEvent.user?.phone && (
                      <p className="flex items-center gap-1.5 font-mono">
                        <Phone className="w-3.5 h-3.5 text-[#7C3AED]" />
                        <span>{inspectEvent.user.phone}</span>
                      </p>
                    )}
                    {inspectEvent.user?.organization && (
                      <p className="flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-[#7C3AED]" />
                        <span>{inspectEvent.user.organization}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-200/70 space-y-2">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#7C3AED]">
                    Event Schedule &amp; Capacity
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Category</span>
                      <span className="font-bold text-[#172554]">
                        {inspectEvent.eventType?.name || "General"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Guest Count</span>
                      <span className="font-bold text-[#7C3AED]">
                        {inspectEvent.guestCount || 0} Guests
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Date &amp; Time</span>
                      <span className="font-bold text-[#172554]">
                        {getEventDateKey(inspectEvent.eventDate) || "TBD"}{" "}
                        {inspectEvent.eventTime ? `· ${inspectEvent.eventTime}` : ""}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Venue</span>
                      <span className="font-bold text-[#172554] truncate block">
                        {inspectEvent.venue || "TBD"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <EventInspectSelections inspectEvent={inspectEvent} />

              {inspectEvent.id && <EventInspectGuestSummary eventId={inspectEvent.id} />}

              {/* Budget & Payment Settlement Bar */}
              {inspectEvent.budget && (
                <div className="p-4 rounded-2xl bg-[#172554] text-white space-y-3 tabular-nums">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-2.5">
                      <Receipt className="w-5 h-5 text-[#F5B942]" />
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-purple-200 block">
                          Event Grand Total
                        </span>
                        <span className="text-xl font-black text-white">
                          ৳{grandTotal.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-purple-100">
                      <div>
                        <span className="text-[10px] text-purple-300 block">Subtotal</span>
                        <span className="font-bold">
                          ৳{Number(inspectEvent.budget.subtotal || 0).toLocaleString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-purple-300 block">Tax / VAT</span>
                        <span className="font-bold">
                          ৳{Number(inspectEvent.budget.tax || 0).toLocaleString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-emerald-300 block">
                          Paid ({paidPct}%)
                        </span>
                        <span className="font-extrabold text-emerald-300">
                          ৳{paid.toLocaleString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-amber-300 block">Remaining Due</span>
                        <span className="font-extrabold text-amber-300">
                          ৳{due.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="w-full h-2 rounded-full bg-white/15 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#E2136E] to-emerald-400"
                      style={{ width: `${paidPct}%` }}
                    />
                  </div>
                </div>
              )}

              {inspectEvent.description && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600">
                  <strong className="text-[#172554]">Notes:</strong>{" "}
                  {inspectEvent.description}
                </div>
              )}

              {inspectEvent.id && <EventActivityTimeline eventId={inspectEvent.id} />}
            </div>
          )}
        </div>

        <DialogFooter className="mt-0 px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex-wrap justify-between gap-2 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            {onCollectPayment && inspectEvent && (
              <button
                type="button"
                onClick={() => {
                  const target = inspectEvent;
                  onClose();
                  onCollectPayment(target);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E2136E] hover:bg-[#c80e60] text-white text-xs font-extrabold transition cursor-pointer"
              >
                <Wallet className="w-3.5 h-3.5" />
                <span>Collect Payment ({paidPct}%)</span>
              </button>
            )}
            <Link
              href="/admin/schedule"
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-purple-50 text-[#172554] text-xs font-bold transition"
            >
              <CalendarClock className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span>Crew</span>
            </Link>
            <Link
              href="/admin/accounting"
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-emerald-50 text-[#172554] text-xs font-bold transition"
            >
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
              <span>P&amp;L</span>
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {inspectEvent?.status !== "CONFIRMED" && (
              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={() => onStatusDecision(inspectEvent, "CONFIRMED")}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Approve</span>
              </button>
            )}
            {inspectEvent?.status !== "CANCELLED" && (
              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={() => onStatusDecision(inspectEvent, "CANCELLED")}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Decline</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                const target = inspectEvent;
                onClose();
                onEdit(target);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold transition shadow-xs cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
