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
import { CheckCircle2 } from "lucide-react";
import { DEPARTMENTS, type StaffFormState } from "./accountingUtils";

interface StaffMemberSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingStaff: any | null;
  staffForm: StaffFormState;
  setStaffForm: React.Dispatch<React.SetStateAction<StaffFormState>>;
  onSubmit: (e: React.FormEvent) => void;
  savingStaff: boolean;
  updatingStaff: boolean;
}

export default function StaffMemberSheet({
  open,
  onOpenChange,
  editingStaff,
  staffForm,
  setStaffForm,
  onSubmit,
  savingStaff,
  updatingStaff,
}: StaffMemberSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="p-0 max-w-md">
        <SheetHeader className="bg-gradient-to-r from-[#172554] to-[#4C1D95] text-white">
          <SheetTitle className="text-white">
            {editingStaff ? "Edit Crew Member" : "Add New Crew Member"}
          </SheetTitle>
          <SheetDescription className="text-purple-200">
            Register workers, roles, departments &amp; daily payout rates.
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={onSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="space-y-1.5">
            <Label>Full Name</Label>
            <Input
              required
              value={staffForm.name}
              onChange={(e) => setStaffForm((p) => ({ ...p, name: e.target.value }))}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Phone Number</Label>
              <Input
                required
                value={staffForm.phone}
                onChange={(e) => setStaffForm((p) => ({ ...p, phone: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Default Daily Rate (৳)</Label>
              <Input
                type="number"
                min={0}
                required
                value={staffForm.defaultDailyRate}
                onChange={(e) =>
                  setStaffForm((p) => ({ ...p, defaultDailyRate: e.target.value }))
                }
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Primary Role / Position Title</Label>
            <Input
              required
              value={staffForm.roleTitle}
              onChange={(e) =>
                setStaffForm((p) => ({ ...p, roleTitle: e.target.value }))
              }
              placeholder="e.g., Lead Bridal Photographer"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Department</Label>
              <Select
                value={staffForm.department}
                onValueChange={(val) =>
                  setStaffForm((p) => ({ ...p, department: val }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DEPARTMENTS.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Employment Type</Label>
              <Select
                value={staffForm.employmentType}
                onValueChange={(val) =>
                  setStaffForm((p) => ({ ...p, employmentType: val }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="FULL_TIME">Full Time</SelectItem>
                  <SelectItem value="FREELANCE">Freelance</SelectItem>
                  <SelectItem value="CONTRACT">Contract</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>bKash / Nagad / Bank Payout Account</Label>
            <Input
              value={staffForm.payoutAccount}
              onChange={(e) =>
                setStaffForm((p) => ({ ...p, payoutAccount: e.target.value }))
              }
              placeholder="e.g., bKash: 017XXXXXXXX"
            />
          </div>

          <SheetFooter className="pt-2">
            <button
              type="submit"
              disabled={savingStaff || updatingStaff}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] text-white text-xs font-extrabold shadow-md transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{editingStaff ? "Save Changes" : "Create Crew Member"}</span>
            </button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
