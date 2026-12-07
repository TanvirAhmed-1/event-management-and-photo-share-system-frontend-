"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, Settings } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { PlatformCapacitySettings } from "./eventAdminUtils";

interface EventConflictBannerProps {
  settings: PlatformCapacitySettings;
  conflictDates: [string, any[]][];
}

export function EventConflictBanner({
  settings,
  conflictDates,
}: EventConflictBannerProps) {
  if (!settings.warnAdminOnSameDate || conflictDates.length === 0) {
    return null;
  }

  return (
    <div className="rounded-2xl bg-amber-50 border border-amber-300/80 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-200 flex items-center justify-center shrink-0">
          <AlertTriangle className="w-5 h-5 text-amber-700" />
        </div>
        <div>
          <h4 className="text-sm font-extrabold text-amber-950">
            Same-Date Event Conflict Alert ({conflictDates.length} Date
            {conflictDates.length > 1 ? "s" : ""})
          </h4>
          <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
            Multiple event requests share the same date (Current limit:{" "}
            <strong>{settings.maxEventsPerDay} event/day</strong>):{" "}
            {conflictDates
              .map(([d, list]) => `${d} (${list.length} events)`)
              .join(" • ")}
          </p>
        </div>
      </div>

      <Link
        href="/admin/settings"
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-900 hover:bg-amber-950 text-white text-xs font-bold shrink-0 transition shadow-xs"
      >
        <Settings className="w-3.5 h-3.5" />
        <span>Capacity Settings</span>
      </Link>
    </div>
  );
}

interface EventConflictOverrideDialogProps {
  conflictEvent: any | null;
  settings: PlatformCapacitySettings;
  overrideLoading: boolean;
  onClose: () => void;
  onConfirmOverride: () => void;
}

export function EventConflictOverrideDialog({
  conflictEvent,
  settings,
  overrideLoading,
  onClose,
  onConfirmOverride,
}: EventConflictOverrideDialogProps) {
  return (
    <Dialog
      open={Boolean(conflictEvent)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent onClose={onClose}>
        <DialogHeader>
          <div className="w-11 h-11 rounded-2xl bg-amber-100 border border-amber-200 flex items-center justify-center mb-2">
            <AlertTriangle className="w-5 h-5 text-amber-700" />
          </div>
          <DialogTitle>Same-Date Capacity Warning</DialogTitle>
          <DialogDescription>
            <strong>{conflictEvent?.title}</strong> is scheduled for a date that has already reached the daily organizer limit (
            <strong>{settings.maxEventsPerDay} event/day</strong>).
          </DialogDescription>
        </DialogHeader>

        <div className="mt-3 rounded-xl bg-amber-50 border border-amber-200/80 p-3.5 text-xs text-amber-900 font-medium leading-relaxed">
          Do you want to review and grant multiple-event access on this same date?
        </div>

        <DialogFooter>
          <button
            type="button"
            onClick={onClose}
            disabled={overrideLoading}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 transition"
          >
            Keep Pending
          </button>
          <button
            type="button"
            onClick={onConfirmOverride}
            disabled={overrideLoading}
            className="px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold shadow-sm transition disabled:opacity-50"
          >
            {overrideLoading
              ? "Granting Access..."
              : "Yes, Grant Multiple Event Access"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
