"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  MilestoneKey,
  useRecordManualPaymentAdminMutation,
} from "@/redux/features/payment/paymentApi";
import { Wallet, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

interface RecordManualPaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  events: Array<{
    eventId: string;
    eventNo: string | null;
    title: string;
    revenueTotal: number;
    paidAmount: number;
  }>;
}

export default function RecordManualPaymentDialog({
  open,
  onOpenChange,
  events,
}: RecordManualPaymentDialogProps) {
  const [eventId, setEventId] = useState("");
  const [milestone, setMilestone] = useState<MilestoneKey>("ADVANCE");
  const [method, setMethod] = useState<"CASH" | "BANK_TRANSFER" | "BKASH" | "NAGAD" | "CARD">("CASH");
  const [amount, setAmount] = useState("");
  const [referenceNo, setReferenceNo] = useState("");
  const [payerAccount, setPayerAccount] = useState("");
  const [notes, setNotes] = useState("");

  const [recordManual, { isLoading }] = useRecordManualPaymentAdminMutation();

  const selectedEvent = events.find((e) => e.eventId === eventId);
  const remainingDue = selectedEvent
    ? Math.max(0, Number(selectedEvent.revenueTotal || 0) - Number(selectedEvent.paidAmount || 0))
    : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventId) {
      toast.error("Please select an event first.");
      return;
    }

    try {
      await recordManual({
        eventId,
        milestone,
        method,
        amount: amount ? Number(amount) : undefined,
        referenceNo: referenceNo.trim() || undefined,
        payerAccount: payerAccount.trim() || undefined,
        notes: notes.trim() || undefined,
      }).unwrap();

      toast.success("Manual payment recorded & AI Photo Cloud synced!");
      setAmount("");
      setReferenceNo("");
      setPayerAccount("");
      setNotes("");
      onOpenChange(false);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to record payment.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-[#172554]">
            <Wallet className="w-5 h-5 text-[#7C3AED]" />
            <span>Record Client Payment (Cash / Bank / Manual bKash)</span>
          </DialogTitle>
          <DialogDescription>
            Verifies offline installment, updates Event P&amp;L revenue, locks date stock, and unlocks AI Photo Finder Cloud.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#172554]">Select Event *</label>
            <Select value={eventId} onValueChange={setEventId}>
              <SelectTrigger className="w-full h-11 rounded-xl border-slate-200 bg-slate-50 text-xs font-semibold">
                <SelectValue placeholder="Choose booked event..." />
              </SelectTrigger>
              <SelectContent>
                {events.map((ev) => (
                  <SelectItem key={ev.eventId} value={ev.eventId}>
                    {ev.title} ({ev.eventNo || "EVT"}) — Due ৳
                    {Math.max(0, ev.revenueTotal - ev.paidAmount).toLocaleString()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedEvent && (
              <p className="text-[11px] font-semibold text-slate-500 tabular-nums">
                Budget: ৳{selectedEvent.revenueTotal.toLocaleString()} • Paid: ৳
                {selectedEvent.paidAmount.toLocaleString()} • Remaining Due: ৳
                {remainingDue.toLocaleString()}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#172554]">Milestone Stage</label>
              <Select
                value={milestone}
                onValueChange={(v) => setMilestone(v as MilestoneKey)}
              >
                <SelectTrigger className="w-full h-10 rounded-xl border-slate-200 bg-slate-50 text-xs font-semibold">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ADVANCE">Booking Advance (30%)</SelectItem>
                  <SelectItem value="PRE_EVENT">Pre-Event Installment (50%)</SelectItem>
                  <SelectItem value="FINAL_SETTLEMENT">Final Settlement (20%)</SelectItem>
                  <SelectItem value="FULL_PAYMENT">Full Remaining Due</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#172554]">Payment Method</label>
              <Select
                value={method}
                onValueChange={(v) => setMethod(v as any)}
              >
                <SelectTrigger className="w-full h-10 rounded-xl border-slate-200 bg-slate-50 text-xs font-semibold">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CASH">Cash (Office / Venue)</SelectItem>
                  <SelectItem value="BANK_TRANSFER">Bank Transfer / BEFTN</SelectItem>
                  <SelectItem value="BKASH">bKash Manual Send Money</SelectItem>
                  <SelectItem value="NAGAD">Nagad</SelectItem>
                  <SelectItem value="CARD">Card POS</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#172554]">
                Amount BDT (Optional override)
              </label>
              <input
                type="number"
                min={1}
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Auto from milestone"
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#172554]">
                TrxID / Receipt Ref
              </label>
              <input
                type="text"
                value={referenceNo}
                onChange={(e) => setReferenceNo(e.target.value)}
                placeholder="e.g. CASH-102 or TrxID"
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#172554]">Payer Account / Phone</label>
              <input
                type="text"
                value={payerAccount}
                onChange={(e) => setPayerAccount(e.target.value)}
                placeholder="017XXXXXXXX"
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#172554]">Admin Notes</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Collected at office..."
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs"
              />
            </div>
          </div>

          <DialogFooter className="pt-2">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="min-h-[40px] px-4 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || !eventId}
              className="min-h-[40px] px-5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Confirm &amp; Issue Invoice</span>
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
