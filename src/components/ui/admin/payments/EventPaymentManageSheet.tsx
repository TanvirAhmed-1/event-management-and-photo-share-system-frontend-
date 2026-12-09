"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  MilestoneKey,
  useGetEventPaymentSummaryQuery,
  useRecordManualPaymentAdminMutation,
  useRefundPaymentAdminMutation,
} from "@/redux/features/payment/paymentApi";
import OfficePaymentCollectForm from "./OfficePaymentCollectForm";
import EventPaymentReceiptsList from "./EventPaymentReceiptsList";
import {
  Wallet,
  Sparkles,
  Receipt,
  ArrowUpRight,
  Loader2,
  User,
  Calendar,
} from "lucide-react";
import toast from "react-hot-toast";

interface EventPaymentManageSheetProps {
  eventId: string | null;
  eventMeta?: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function EventPaymentManageSheet({
  eventId,
  eventMeta,
  open,
  onOpenChange,
}: EventPaymentManageSheetProps) {
  const { data, isLoading } = useGetEventPaymentSummaryQuery(eventId || "", {
    skip: !open || !eventId,
  });
  const [recordManual, { isLoading: isSaving }] = useRecordManualPaymentAdminMutation();
  const [refundPayment, { isLoading: isRefunding }] = useRefundPaymentAdminMutation();

  const [milestone, setMilestone] = useState<MilestoneKey>("ADVANCE");
  const [method, setMethod] = useState<
    "CASH" | "BANK_TRANSFER" | "BKASH" | "NAGAD" | "CARD"
  >("CASH");
  const [percentInput, setPercentInput] = useState<string>("30");
  const [amountInput, setAmountInput] = useState<string>("");
  const [referenceNo, setReferenceNo] = useState("");
  const [notes, setNotes] = useState("");
  const [lastPaymentId, setLastPaymentId] = useState<string | null>(null);

  const summary = data?.data;
  const schedule = summary?.schedule;
  const grandTotal = schedule?.grandTotal || Number(eventMeta?.schedule?.grandTotal || 0);
  const dueAmount = schedule?.dueAmount ?? Number(eventMeta?.schedule?.dueAmount || 0);
  const payments = summary?.payments || [];

  useEffect(() => {
    if (!open || !schedule) return;
    setLastPaymentId(null);
    const nextKey = schedule.nextDueMilestone || "FULL_PAYMENT";
    setMilestone(nextKey);
    const matched = schedule.milestones.find((m) => m.key === nextKey);
    const defaultAmt = matched?.remaining || schedule.dueAmount;
    const defaultPct =
      grandTotal > 0 ? Math.round((defaultAmt / grandTotal) * 1000) / 10 : 0;
    setAmountInput(defaultAmt > 0 ? String(Math.round(defaultAmt)) : "");
    setPercentInput(defaultPct > 0 ? String(defaultPct) : "");
  }, [open, eventId, schedule?.paid, grandTotal]);

  const applyPreset = (key: MilestoneKey, pct: number, amt: number) => {
    setMilestone(key);
    const clampedAmt = Math.min(dueAmount, Math.max(0, Math.round(amt)));
    setAmountInput(String(clampedAmt));
    setPercentInput(String(pct));
  };

  const handlePercentChange = (val: string) => {
    setPercentInput(val);
    const pct = Number(val);
    if (!isNaN(pct) && pct > 0 && grandTotal > 0) {
      setAmountInput(String(Math.min(dueAmount, Math.round((grandTotal * pct) / 100))));
    }
  };

  const handleAmountChange = (val: string) => {
    setAmountInput(val);
    const amt = Number(val);
    if (!isNaN(amt) && amt > 0 && grandTotal > 0) {
      setPercentInput(String(Math.min(100, Math.round((amt / grandTotal) * 1000) / 10)));
    }
  };

  const handleCollectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventId) return;
    const parsedAmt = Number(amountInput);
    if (!parsedAmt || parsedAmt <= 0) {
      toast.error("Enter a valid payment amount greater than ৳0.");
      return;
    }

    try {
      const res = await recordManual({
        eventId,
        milestone,
        method,
        amount: parsedAmt,
        referenceNo: referenceNo.trim() || undefined,
        payerAccount: eventMeta?.customer?.phone || undefined,
        notes:
          notes.trim() || `Office collected (${percentInput || "custom"}% — ${method})`,
      }).unwrap();

      toast.success("Office payment recorded & invoice generated!");
      setLastPaymentId(res?.data?.payment?.id || null);
      setReferenceNo("");
      setNotes("");
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to collect payment.");
    }
  };

  const handleRefund = async (p: any) => {
    const reason = window.prompt(
      `Refund reason for ${p.invoiceNo || p.paymentNo} (৳${Number(p.amount).toLocaleString()}):`,
      "Admin office adjustment / cancellation"
    );
    if (!reason || reason.trim().length < 3) return;
    try {
      await refundPayment({ paymentId: p.id, reason: reason.trim() }).unwrap();
      toast.success("Payment refunded & event balance updated.");
    } catch (err: any) {
      toast.error(err?.data?.message || "Refund failed.");
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-2xl p-0 flex flex-col">
        <SheetHeader className="px-6 py-4 border-b border-slate-200 bg-slate-50/70 shrink-0">
          <SheetTitle className="flex items-center gap-2 text-[#172554]">
            <Wallet className="w-5 h-5 text-[#E2136E]" />
            <span>Manage Event Installments &amp; Office Payment</span>
          </SheetTitle>
          <SheetDescription className="truncate">
            {summary?.title || eventMeta?.title || "Event Booking"} &bull;{" "}
            {summary?.eventNo || eventMeta?.eventNo || ""}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {isLoading || !schedule ? (
            <div className="py-12 flex items-center justify-center gap-2 text-xs font-bold text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-[#7C3AED]" />
              <span>Loading event payment ledger...</span>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                  <span className="text-[10px] font-extrabold uppercase text-slate-400 flex items-center gap-1">
                    <User className="w-3 h-3 text-[#7C3AED]" /> Booked By Client
                  </span>
                  <p className="font-extrabold text-[#172554]">
                    {eventMeta?.customer?.name || "Event Host"}
                  </p>
                  <p className="text-slate-600 font-mono">
                    {eventMeta?.customer?.phone || "No phone"}
                  </p>
                  <p className="text-slate-500 truncate">{eventMeta?.customer?.email}</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-purple-50/50 border border-purple-200/70 space-y-1">
                  <span className="text-[10px] font-extrabold uppercase text-[#7C3AED] flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> Date &amp; AI Cloud
                  </span>
                  <p className="font-extrabold text-[#172554]">
                    {summary?.eventDate
                      ? new Date(summary.eventDate).toLocaleDateString()
                      : "Date TBD"}
                  </p>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      summary?.aiCloud?.isActive
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    <Sparkles className="w-3 h-3" />
                    {summary?.aiCloud?.isActive
                      ? `AI Photo Cloud Active (${(summary.aiCloud.storageLimitMB / 1024).toFixed(1)} GB)`
                      : "AI Cloud Locked (Requires 30% Advance)"}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-2.5 tabular-nums">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-extrabold text-[#172554]">
                    Overall Paid: ৳{schedule.paid.toLocaleString()} ({schedule.paidPercent}%)
                  </span>
                  <span className="font-extrabold text-amber-700">
                    Due: ৳{schedule.dueAmount.toLocaleString()} / Total: ৳
                    {schedule.grandTotal.toLocaleString()}
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#E2136E] via-[#7C3AED] to-emerald-500 transition-all"
                    style={{ width: `${schedule.paidPercent}%` }}
                  />
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1">
                  {schedule.milestones.map((m) => (
                    <button
                      key={m.key}
                      type="button"
                      disabled={m.remaining <= 0.01}
                      onClick={() => applyPreset(m.key, m.percentage, m.remaining)}
                      className={`p-2.5 rounded-xl border text-left transition text-[11px] ${
                        m.status === "PAID"
                          ? "border-emerald-200 bg-emerald-50/60 text-emerald-800 cursor-default"
                          : milestone === m.key
                          ? "border-[#E2136E] bg-pink-50/70 ring-1 ring-[#E2136E]/30 cursor-pointer"
                          : "border-slate-200 hover:border-purple-300 cursor-pointer"
                      }`}
                    >
                      <div className="flex items-center justify-between font-extrabold">
                        <span>{m.percentage}%</span>
                        <span>{m.status}</span>
                      </div>
                      <p className="font-bold truncate mt-0.5">{m.label}</p>
                      <p className="text-[10px] opacity-80">
                        {m.remaining > 0.01
                          ? `Due ৳${m.remaining.toLocaleString()}`
                          : "Settled"}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <OfficePaymentCollectForm
                schedule={schedule}
                milestone={milestone}
                setMilestone={setMilestone}
                method={method}
                setMethod={setMethod}
                percentInput={percentInput}
                onPercentChange={handlePercentChange}
                amountInput={amountInput}
                onAmountChange={handleAmountChange}
                referenceNo={referenceNo}
                setReferenceNo={setReferenceNo}
                notes={notes}
                setNotes={setNotes}
                isSaving={isSaving}
                onFillFullDue={() =>
                  applyPreset("FULL_PAYMENT", 100 - schedule.paidPercent, schedule.dueAmount)
                }
                onSubmit={handleCollectSubmit}
              />

              {lastPaymentId && (
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 flex items-center justify-between gap-3 text-xs">
                  <span className="font-bold text-emerald-900">
                    Receipt generated &amp; AI Photo Cloud updated!
                  </span>
                  <Link
                    href={`/payment/success?paymentId=${lastPaymentId}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-bold"
                  >
                    <Receipt className="w-3.5 h-3.5" />
                    <span>Open Invoice</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </Link>
                </div>
              )}

              <EventPaymentReceiptsList
                payments={payments}
                isRefunding={isRefunding}
                onRefund={handleRefund}
              />
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
