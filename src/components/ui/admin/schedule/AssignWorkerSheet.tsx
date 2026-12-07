"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { CheckCircle2, Sparkles } from "lucide-react";
import type { AssignFormState } from "./scheduleUtils";

interface AssignWorkerSheetProps {
  assignSheetEvent: any | null;
  onClose: () => void;
  staffList: any[];
  assignForm: AssignFormState;
  setAssignForm: React.Dispatch<React.SetStateAction<AssignFormState>>;
  onSelectStaff: (staffId: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  assigningWorker: boolean;
}

export default function AssignWorkerSheet({
  assignSheetEvent,
  onClose,
  staffList,
  assignForm,
  setAssignForm,
  onSelectStaff,
  onSubmit,
  assigningWorker,
}: AssignWorkerSheetProps) {
  return (
    <Sheet
      open={Boolean(assignSheetEvent)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent side="right" className="p-0 max-w-lg">
        <SheetHeader className="bg-gradient-to-r from-[#172554] to-[#4C1D95] text-white">
          <SheetTitle className="text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#F5B942]" />
            <span>Assign Crew &amp; Benefits</span>
          </SheetTitle>
          <SheetDescription className="text-purple-200">
            {assignSheetEvent?.title}
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={onSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="space-y-1.5">
            <Label>Select Worker / Crew Member</Label>
            <Select value={assignForm.staffMemberId} onValueChange={onSelectStaff}>
              <SelectTrigger>
                <SelectValue placeholder="Choose crew member" />
              </SelectTrigger>
              <SelectContent>
                {staffList.map((member: any) => (
                  <SelectItem key={member.id} value={member.id}>
                    {member.name} — {member.department} (৳
                    {Number(member.defaultDailyRate || 0).toLocaleString()})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Assigned Event Position / Duty</Label>
            <Input
              required
              value={assignForm.position}
              onChange={(e) =>
                setAssignForm((p) => ({ ...p, position: e.target.value }))
              }
              placeholder="e.g., Lead Bridal Photographer, Stage Head"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Shift Start</Label>
              <Input
                value={assignForm.shiftStart}
                onChange={(e) =>
                  setAssignForm((p) => ({ ...p, shiftStart: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label>Shift End</Label>
              <Input
                value={assignForm.shiftEnd}
                onChange={(e) =>
                  setAssignForm((p) => ({ ...p, shiftEnd: e.target.value }))
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Base Wage (৳)</Label>
              <Input
                type="number"
                min={0}
                required
                value={assignForm.baseWage}
                onChange={(e) =>
                  setAssignForm((p) => ({ ...p, baseWage: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label>Bonus (৳)</Label>
              <Input
                type="number"
                min={0}
                value={assignForm.bonusAmount}
                onChange={(e) =>
                  setAssignForm((p) => ({ ...p, bonusAmount: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label>Allowance (৳)</Label>
              <Input
                type="number"
                min={0}
                value={assignForm.allowanceAmount}
                onChange={(e) =>
                  setAssignForm((p) => ({ ...p, allowanceAmount: e.target.value }))
                }
              />
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-purple-50 border border-purple-200 flex items-center justify-between text-xs">
            <span className="font-bold text-[#172554]">Total Payable (Wage + Benefits):</span>
            <span className="text-base font-black text-[#7C3AED]">
              ৳
              {(
                Number(assignForm.baseWage || 0) +
                Number(assignForm.bonusAmount || 0) +
                Number(assignForm.allowanceAmount || 0)
              ).toLocaleString()}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Advance / Paid Now (৳)</Label>
              <Input
                type="number"
                min={0}
                value={assignForm.paidAmount}
                onChange={(e) =>
                  setAssignForm((p) => ({ ...p, paidAmount: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label>Payment Method</Label>
              <Select
                value={assignForm.paymentMethod}
                onValueChange={(val) =>
                  setAssignForm((p) => ({ ...p, paymentMethod: val }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BKASH">bKash</SelectItem>
                  <SelectItem value="NAGAD">Nagad</SelectItem>
                  <SelectItem value="BANK">Bank Transfer</SelectItem>
                  <SelectItem value="CASH">Cash</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <SheetFooter className="pt-2">
            <button
              type="submit"
              disabled={assigningWorker}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] text-white text-xs font-extrabold shadow-md transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{assigningWorker ? "Assigning..." : "Save Assignment & Payroll"}</span>
            </button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
