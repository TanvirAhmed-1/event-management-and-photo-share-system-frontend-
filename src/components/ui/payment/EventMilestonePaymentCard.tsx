"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MilestoneKey,
  useGetEventPaymentSummaryQuery,
  useInitiateBkashPaymentMutation,
} from "@/redux/features/payment/paymentApi";
import {
  Wallet,
  Sparkles,
  CheckCircle2,
  Clock,
  Receipt,
  Loader2,
  Lock,
  ArrowUpRight,
} from "lucide-react";
import toast from "react-hot-toast";

interface EventMilestonePaymentCardProps {
  eventId: string;
}

const MILESTONE_LABELS: Record<string, string> = {
  ADVANCE: "Booking Advance (30%)",
  PRE_EVENT: "Pre-Event Installment (50%)",
  FINAL_SETTLEMENT: "Final Settlement (20%)",
  FULL_PAYMENT: "Full Remaining Settlement",
  CUSTOM: "Installment Payment",
};

export default function EventMilestonePaymentCard({
  eventId,
}: EventMilestonePaymentCardProps) {
  const router = useRouter();
  const { data, isLoading } = useGetEventPaymentSummaryQuery(eventId, {
    skip: !eventId,
  });
  const [initiateBkash, { isLoading: isInitiating }] =
    useInitiateBkashPaymentMutation();

  const handlePayBkash = async (milestone: MilestoneKey) => {
    try {
      const res = await initiateBkash({ eventId, milestone }).unwrap();
      if (res.data?.bkashURL) {
        if (res.data.bkashURL.startsWith("http")) {
          window.location.href = res.data.bkashURL;
        } else {
          router.push(res.data.bkashURL);
        }
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to start bKash payment.");
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 rounded-3xl bg-white border border-slate-200/80 flex items-center gap-2 text-xs font-bold text-slate-500">
        <Loader2 className="w-4 h-4 animate-spin text-[#7C3AED]" />
        <span>Loading milestone payment schedule...</span>
      </div>
    );
  }

  const summary = data?.data;
  if (!summary || !summary.schedule) return null;

  const { schedule, aiCloud, payments } = summary;
  if (schedule.grandTotal <= 0) return null;

  return (
    <div className="p-6 sm:p-7 rounded-3xl bg-white border border-slate-200/85 shadow-xs space-y-6">
      {/* Header & Progress Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-pink-50 text-[#E2136E] border border-pink-200 text-[11px] font-extrabold">
              <Wallet className="w-3.5 h-3.5" />
              <span>3-Stage Milestone Payment &amp; bKash Sandbox</span>
            </span>

            {aiCloud.isActive ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-extrabold">
                <Sparkles className="w-3 h-3" />
                <span>
                  AI Photo Cloud Active ({(aiCloud.storageLimitMB / 1024).toFixed(1)} GB)
                </span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-bold">
                <Lock className="w-3 h-3" />
                <span>Pay 30% Advance to Unlock AI Photo Cloud</span>
              </span>
            )}
          </div>

          <h2 className="text-lg sm:text-xl font-extrabold text-[#172554]">
            Payment Schedule &amp; Invoices
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3 tabular-nums">
          <div className="text-right">
            <p className="text-[11px] font-bold text-slate-400 uppercase">
              Paid / Total Budget
            </p>
            <p className="text-base sm:text-lg font-black text-[#172554]">
              ৳{schedule.paid.toLocaleString()}{" "}
              <span className="text-xs font-semibold text-slate-400">
                / ৳{schedule.grandTotal.toLocaleString()} ({schedule.paidPercent}%)
              </span>
            </p>
          </div>

          {!schedule.isFullyPaid && (
            <button
              type="button"
              disabled={isInitiating}
              onClick={() => handlePayBkash("FULL_PAYMENT")}
              className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-xl bg-[#172554] hover:bg-[#1e3a8a] text-white text-xs font-extrabold transition cursor-pointer disabled:opacity-50"
            >
              <span>Pay Full Remaining (৳{schedule.dueAmount.toLocaleString()})</span>
            </button>
          )}
        </div>
      </div>

      {/* Linear Progress */}
      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-[#E2136E] via-[#7C3AED] to-emerald-500 transition-all duration-500"
          style={{ width: `${schedule.paidPercent}%` }}
        />
      </div>

      {/* 3 Milestone Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {schedule.milestones.map((m, idx) => {
          const isNextDue = schedule.nextDueMilestone === m.key;
          return (
            <div
              key={m.key}
              className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 transition ${
                m.status === "PAID"
                  ? "border-emerald-200 bg-emerald-50/40"
                  : isNextDue
                  ? "border-[#E2136E]/60 bg-pink-50/40 shadow-xs"
                  : "border-slate-200 bg-slate-50/40"
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold text-slate-500">
                    Stage {idx + 1} • {m.percentage}%
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      m.status === "PAID"
                        ? "bg-emerald-100 text-emerald-700"
                        : m.status === "PARTIAL"
                        ? "bg-amber-100 text-amber-800"
                        : m.status === "DUE"
                        ? "bg-pink-100 text-[#E2136E]"
                        : "bg-slate-200/70 text-slate-600"
                    }`}
                  >
                    {m.status === "PAID" ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <Clock className="w-3 h-3" />
                    )}
                    <span>{m.status}</span>
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-extrabold text-[#172554]">
                    {m.label}
                  </h3>
                  <p className="text-xl font-black text-[#172554] tabular-nums mt-0.5">
                    ৳{m.amount.toLocaleString()}
                  </p>
                  {m.remaining > 0 && m.paidPortion > 0 && (
                    <p className="text-[11px] font-bold text-amber-700 tabular-nums">
                      Remaining: ৳{m.remaining.toLocaleString()}
                    </p>
                  )}
                </div>

                <p className="text-[11px] text-slate-500 leading-relaxed">
                  {m.description}
                </p>
                {m.dueDate && m.status !== "PAID" && (
                  <p className="text-[10px] font-bold text-slate-400">
                    Target Due Date: {new Date(m.dueDate).toLocaleDateString()}
                  </p>
                )}
              </div>

              {m.remaining > 0.01 ? (
                <button
                  type="button"
                  disabled={isInitiating}
                  onClick={() => handlePayBkash(m.key)}
                  className={`w-full min-h-[40px] rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50 ${
                    isNextDue
                      ? "bg-[#E2136E] hover:bg-[#c80e60] text-white shadow-sm"
                      : "bg-white border border-slate-200 hover:border-[#E2136E] text-[#172554]"
                  }`}
                >
                  <Wallet className="w-3.5 h-3.5" />
                  <span>Pay ৳{m.remaining.toLocaleString()} with bKash</span>
                </button>
              ) : (
                <div className="w-full min-h-[38px] rounded-xl bg-emerald-100/70 text-emerald-800 text-xs font-extrabold inline-flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Stage Settled</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Payment Receipts History */}
      {payments.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Receipt className="w-3.5 h-3.5 text-[#7C3AED]" />
            <span>Payment Receipts &amp; Tax Invoices ({payments.length})</span>
          </h3>
          <div className="rounded-2xl border border-slate-200 overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Invoice</th>
                  <th className="py-2.5 px-3">Milestone</th>
                  <th className="py-2.5 px-3">Method</th>
                  <th className="py-2.5 px-3">TrxID</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                  <th className="py-2.5 px-3 text-right">Status</th>
                  <th className="py-2.5 px-3 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-3 font-mono font-bold text-[#172554]">
                      {p.invoiceNo || p.paymentNo}
                    </td>
                    <td className="py-2.5 px-3">
                      {MILESTONE_LABELS[p.milestone] || p.milestone}
                    </td>
                    <td className="py-2.5 px-3 font-semibold">{p.method}</td>
                    <td className="py-2.5 px-3 font-mono text-slate-500">
                      {p.gatewayTxnId || "—"}
                    </td>
                    <td className="py-2.5 px-3 text-right font-extrabold text-[#172554]">
                      ৳{p.amount.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                          p.status === "SUCCESSFUL"
                            ? "bg-emerald-50 text-emerald-700"
                            : p.status === "PENDING"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {p.status === "SUCCESSFUL" ? (
                        <Link
                          href={`/payment/success?paymentId=${p.id}`}
                          className="inline-flex items-center gap-1 font-bold text-[#7C3AED] hover:underline"
                        >
                          <span>Invoice</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </Link>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
