"use client";

import React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MilestoneKey } from "@/redux/features/payment/paymentApi";
import { CheckCircle2, Loader2 } from "lucide-react";

interface OfficePaymentCollectFormProps {
  schedule: {
    paidPercent: number;
    dueAmount: number;
  };
  milestone: MilestoneKey;
  setMilestone: (val: MilestoneKey) => void;
  method: "CASH" | "BANK_TRANSFER" | "BKASH" | "NAGAD" | "CARD";
  setMethod: (val: "CASH" | "BANK_TRANSFER" | "BKASH" | "NAGAD" | "CARD") => void;
  percentInput: string;
  onPercentChange: (val: string) => void;
  amountInput: string;
  onAmountChange: (val: string) => void;
  referenceNo: string;
  setReferenceNo: (val: string) => void;
  notes: string;
  setNotes: (val: string) => void;
  isSaving: boolean;
  onFillFullDue: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function OfficePaymentCollectForm({
  schedule,
  milestone,
  setMilestone,
  method,
  setMethod,
  percentInput,
  onPercentChange,
  amountInput,
  onAmountChange,
  referenceNo,
  setReferenceNo,
  notes,
  setNotes,
  isSaving,
  onFillFullDue,
  onSubmit,
}: OfficePaymentCollectFormProps) {
  if (schedule.dueAmount <= 0.01) {
    return (
      <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-extrabold text-emerald-800 flex items-center gap-2">
        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
        <span>This event is 100% paid and settled!</span>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="p-5 rounded-2xl border border-pink-200 bg-pink-50/30 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-extrabold text-[#172554]">
          Collect Payment (Office Visit / Bank / Cash)
        </h3>
        <button
          type="button"
          onClick={onFillFullDue}
          className="px-2.5 py-1 rounded-lg bg-[#172554] text-white text-[10px] font-bold cursor-pointer"
        >
          Fill Full Due (৳{schedule.dueAmount.toLocaleString()})
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-[#172554]">Milestone Stage</label>
          <Select value={milestone} onValueChange={(v) => setMilestone(v as MilestoneKey)}>
            <SelectTrigger className="w-full h-10 bg-white text-xs font-semibold rounded-xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ADVANCE">Booking Advance (30%)</SelectItem>
              <SelectItem value="PRE_EVENT">Pre-Event (50%)</SelectItem>
              <SelectItem value="FINAL_SETTLEMENT">Final Settlement (20%)</SelectItem>
              <SelectItem value="FULL_PAYMENT">Full Remaining Due</SelectItem>
              <SelectItem value="CUSTOM">Custom Percentage</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-bold text-[#172554]">Percentage (%)</label>
          <input
            type="number"
            min={1}
            max={100}
            step="0.5"
            value={percentInput}
            onChange={(e) => onPercentChange(e.target.value)}
            className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs font-bold tabular-nums"
          />
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-bold text-[#172554]">
            Amount Received (৳ BDT) *
          </label>
          <input
            type="number"
            min={1}
            max={Math.ceil(schedule.dueAmount)}
            required
            value={amountInput}
            onChange={(e) => onAmountChange(e.target.value)}
            className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs font-extrabold text-[#E2136E] tabular-nums"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-[#172554]">Collection Method</label>
          <Select value={method} onValueChange={(v) => setMethod(v as any)}>
            <SelectTrigger className="w-full h-10 bg-white text-xs font-semibold rounded-xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="CASH">Office Cash Counter</SelectItem>
              <SelectItem value="BANK_TRANSFER">Bank / BEFTN</SelectItem>
              <SelectItem value="BKASH">bKash Manual Send</SelectItem>
              <SelectItem value="NAGAD">Nagad</SelectItem>
              <SelectItem value="CARD">Card POS</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-bold text-[#172554]">
            Receipt / Voucher Ref
          </label>
          <input
            type="text"
            value={referenceNo}
            onChange={(e) => setReferenceNo(e.target.value)}
            placeholder="Auto or Cash Receipt #"
            className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs"
          />
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-bold text-[#172554]">Office Collector Note</label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Paid at Dhanmondi office"
            className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isSaving}
        className="w-full min-h-[42px] rounded-xl bg-[#E2136E] hover:bg-[#c80e60] text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
      >
        {isSaving ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <CheckCircle2 className="w-4 h-4" />
        )}
        <span>
          {isSaving
            ? "Recording Payment..."
            : `Add ৳${Number(amountInput || 0).toLocaleString()} (${percentInput || 0}%) to Event Ledger`}
        </span>
      </button>
    </form>
  );
}
