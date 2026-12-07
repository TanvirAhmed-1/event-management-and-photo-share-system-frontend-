"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { BlockFormState } from "./scheduleUtils";

interface DateBlockDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedDateKey: string;
  maxPerDayDefault: number;
  blockForm: BlockFormState;
  setBlockForm: React.Dispatch<React.SetStateAction<BlockFormState>>;
  onSubmit: (e: React.FormEvent) => void;
  savingBlock: boolean;
}

export default function DateBlockDialog({
  open,
  onOpenChange,
  selectedDateKey,
  maxPerDayDefault,
  blockForm,
  setBlockForm,
  onSubmit,
  savingBlock,
}: DateBlockDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onClose={() => onOpenChange(false)} className="max-w-md">
        <DialogHeader>
          <DialogTitle>Manage Date Rule — {selectedDateKey}</DialogTitle>
          <DialogDescription>
            Block this date, hold it for VIP clients, or override daily event capacity.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label>Date Availability Status</Label>
            <Select
              value={blockForm.status}
              onValueChange={(val) => setBlockForm((p) => ({ ...p, status: val }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Choose status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="BLOCKED">Blocked / Closed for Bookings</SelectItem>
                <SelectItem value="VIP_RESERVED">VIP Reserved Hold</SelectItem>
                <SelectItem value="HOLIDAY">Staff Holiday / Equipment Maintenance</SelectItem>
                <SelectItem value="OPEN_OVERRIDE">Open with Custom Max Capacity</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Max Events Override (Optional)</Label>
            <Input
              type="number"
              min={0}
              max={20}
              value={blockForm.maxEventsOverride}
              onChange={(e) =>
                setBlockForm((p) => ({ ...p, maxEventsOverride: e.target.value }))
              }
              placeholder={`Default is ${maxPerDayDefault} event(s)/day`}
            />
          </div>

          <div className="space-y-1.5">
            <Label>Internal Reason / Note</Label>
            <Textarea
              rows={2}
              value={blockForm.reason}
              onChange={(e) => setBlockForm((p) => ({ ...p, reason: e.target.value }))}
              placeholder="e.g., Peak wedding season hold or generator servicing"
            />
          </div>

          <DialogFooter>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingBlock}
              className="px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold shadow-sm transition cursor-pointer disabled:opacity-50"
            >
              {savingBlock ? "Saving..." : "Save Date Rule"}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
