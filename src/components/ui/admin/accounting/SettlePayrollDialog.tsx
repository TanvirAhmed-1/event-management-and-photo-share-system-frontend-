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
import type { SettleFormState } from "./accountingUtils";

interface SettlePayrollDialogProps {
  settleTarget: any | null;
  onClose: () => void;
  settleForm: SettleFormState;
  setSettleForm: React.Dispatch<React.SetStateAction<SettleFormState>>;
  onSubmit: (e: React.FormEvent) => void;
  settlingPay: boolean;
}

export default function SettlePayrollDialog({
  settleTarget,
  onClose,
  settleForm,
  setSettleForm,
  onSubmit,
  settlingPay,
}: SettlePayrollDialogProps) {
  return (
    <Dialog
      open={Boolean(settleTarget)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent onClose={onClose} className="max-w-md">
        <DialogHeader>
          <DialogTitle>Settle Worker Payment &amp; Benefits</DialogTitle>
          <DialogDescription>
            {settleTarget?.staffMember?.name} ({settleTarget?.position}) — Base Wage: ৳
            {Number(settleTarget?.baseWage || 0).toLocaleString()}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-3.5 mt-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Performance Bonus (৳)</Label>
              <Input
                type="number"
                min={0}
                value={settleForm.bonusAmount}
                onChange={(e) =>
                  setSettleForm((p) => ({ ...p, bonusAmount: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1">
              <Label>Food/Transport Allowance (৳)</Label>
              <Input
                type="number"
                min={0}
                value={settleForm.allowanceAmount}
                onChange={(e) =>
                  setSettleForm((p) => ({ ...p, allowanceAmount: e.target.value }))
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Paid Amount (৳)</Label>
              <Input
                type="number"
                min={0}
                value={settleForm.paidAmount}
                onChange={(e) =>
                  setSettleForm((p) => ({ ...p, paidAmount: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1">
              <Label>Method</Label>
              <Select
                value={settleForm.paymentMethod}
                onValueChange={(val) =>
                  setSettleForm((p) => ({ ...p, paymentMethod: val }))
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

          <DialogFooter>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={settlingPay}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              {settlingPay ? "Saving..." : "Confirm Payout"}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
