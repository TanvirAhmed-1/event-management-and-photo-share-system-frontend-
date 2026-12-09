"use client";

import React, { useEffect, useState } from "react";
import { Calendar, Layers, RotateCcw } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ServiceStockOverviewItem } from "@/redux/features/serviceCatalog/serviceCatalogApi";

interface ServiceDateOverrideDialogProps {
  target: ServiceStockOverviewItem | null;
  selectedDate: string;
  onClose: () => void;
  onSave: (payload: { date: string; stockLimit: number; note?: string }) => Promise<void>;
  onResetOverride: (date: string) => Promise<void>;
  isSaving: boolean;
}

export default function ServiceDateOverrideDialog({
  target,
  selectedDate,
  onClose,
  onSave,
  onResetOverride,
  isSaving,
}: ServiceDateOverrideDialogProps) {
  const [date, setDate] = useState(selectedDate);
  const [stockLimit, setStockLimit] = useState("3");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (target) {
      setDate(selectedDate);
      setStockLimit(String(target.effectiveStock));
      setNote(target.overrideNote || "");
    }
  }, [target, selectedDate]);

  if (!target) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(stockLimit, 10);
    if (Number.isNaN(num) || num < 0 || num > 100) return;
    await onSave({
      date,
      stockLimit: num,
      note: note.trim() || undefined,
    });
  };

  return (
    <Dialog open={Boolean(target)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent onClose={onClose} className="max-w-md p-6 space-y-4">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base font-extrabold text-[#172554]">
            <Layers className="w-4 h-4 text-[#7C3AED]" />
            <span>Date-Specific Stock Limit</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Customize stock for <strong className="text-[#172554]">{target.serviceName}</strong>{" "}
            on a specific date (default: {target.defaultDailyStock} slots/day). Set <strong>0</strong>{" "}
            to block bookings on that date.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#172554]">Target Date *</Label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="pl-9 h-10 text-xs font-semibold"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#172554]">
              Stock Limit for {date} (Already booked on {selectedDate}: {target.bookedQty})
            </Label>
            <Input
              type="number"
              min="0"
              max="100"
              value={stockLimit}
              onChange={(e) => setStockLimit(e.target.value)}
              required
              className="h-10 text-sm font-bold tabular-nums"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-[#172554]">Reason / Note (Optional)</Label>
            <Input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Extra freelance crew hired / Eid rush"
              className="h-10 text-xs"
            />
          </div>

          <DialogFooter className="pt-2 flex flex-wrap items-center justify-between gap-2">
            {target.isDateOverridden ? (
              <button
                type="button"
                disabled={isSaving}
                onClick={() => onResetOverride(date)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-700 transition cursor-pointer disabled:opacity-50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset to Default ({target.defaultDailyStock})</span>
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-extrabold shadow-xs transition cursor-pointer disabled:opacity-50"
              >
                {isSaving ? "Saving..." : "Save Date Stock"}
              </button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
