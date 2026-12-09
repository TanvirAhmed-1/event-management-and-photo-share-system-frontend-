"use client";

import React from "react";
import {
  Receipt,
  CheckCircle2,
  Calendar,
  MapPin,
  Users,
  Sparkles,
  ShieldCheck,
} from "lucide-react";

const MILESTONE_LABELS: Record<string, string> = {
  ADVANCE: "Booking Advance (30%)",
  PRE_EVENT: "Pre-Event Installment (50%)",
  FINAL_SETTLEMENT: "Final Settlement (20%)",
  FULL_PAYMENT: "Full Settlement",
  CUSTOM: "Installment Payment",
};

interface PaymentInvoiceSheetProps {
  receipt: any;
}

/**
 * Official Printable A4 Payment Invoice & 3-Stage Milestone Receipt (.eventora-print-area)
 */
export default function PaymentInvoiceSheet({ receipt }: PaymentInvoiceSheetProps) {
  if (!receipt?.payment) return null;

  const { payment, customer, event, schedule } = receipt;
  const services = event?.services || [];
  const foods = event?.foods || [];
  const history = event?.paymentHistory || [];

  return (
    <div className="eventora-print-area bg-white rounded-3xl border border-slate-200/90 shadow-lg overflow-hidden">
      {/* Top Invoice Brand Banner */}
      <div className="bg-[#172554] text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#F5B942] mb-1.5">
            <Receipt className="w-4 h-4" />
            <span>Official Payment Tax Invoice</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">Eventora</h2>
          <p className="text-xs text-slate-300 mt-1">
            Bangladesh Event Management &amp; AI Guest Photo Delivery • Dhaka, Bangladesh
          </p>
        </div>

        <div className="sm:text-right space-y-1.5">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold ${
              payment.status === "SUCCESSFUL"
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/40"
                : "bg-amber-500/20 text-amber-200 border border-amber-400/40"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>
              {schedule?.isFullyPaid
                ? "100% SETTLED INVOICE"
                : payment.status === "SUCCESSFUL"
                ? "PAYMENT VERIFIED"
                : payment.status}
            </span>
          </span>
          <p className="text-xs font-mono text-slate-200">
            Invoice No: <span className="font-bold text-white">{payment.invoiceNo}</span>
          </p>
          <p className="text-[11px] font-mono text-slate-300">
            Receipt ID: {payment.paymentNo}
          </p>
        </div>
      </div>

      {/* Invoice Body */}
      <div className="p-6 sm:p-8 space-y-7">
        {/* Customer + Transaction + Event Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              Billed To
            </span>
            <p className="text-sm font-extrabold text-[#172554]">
              {customer?.name || "Eventora Client"}
            </p>
            <p className="text-slate-600">{customer?.email}</p>
            <p className="text-slate-600 font-mono">{customer?.phone}</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              Transaction Details
            </span>
            <p className="font-bold text-[#172554]">
              Method: {payment.method}{" "}
              {payment.payerAccount ? `(${payment.payerAccount})` : ""}
            </p>
            <p className="text-slate-600">
              Stage: {MILESTONE_LABELS[payment.milestone] || payment.milestone}
            </p>
            <p className="font-mono text-emerald-700 font-bold">
              TrxID: {payment.gatewayTxnId || "PENDING"}
            </p>
            <p className="text-slate-500">
              Paid At:{" "}
              {payment.paidAt
                ? new Date(payment.paidAt).toLocaleString()
                : new Date(payment.createdAt).toLocaleString()}
            </p>
          </div>

          {event && (
            <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-200/70 space-y-1">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#7C3AED]">
                Event Schedule
              </span>
              <p className="text-sm font-extrabold text-[#172554] truncate">
                {event.title}
              </p>
              <p className="text-[11px] font-mono text-slate-500">
                Booking Ref: {event.eventNo || event.id.slice(0, 8)}
              </p>
              <div className="flex items-center gap-1.5 text-slate-600 pt-0.5">
                <Calendar className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
                <span>
                  {event.eventDate
                    ? new Date(event.eventDate).toLocaleDateString()
                    : "TBD"}
                </span>
              </div>
              {event.venue && (
                <div className="flex items-center gap-1.5 text-slate-600">
                  <MapPin className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
                  <span className="truncate">{event.venue}</span>
                </div>
              )}
              {event.guestCount && (
                <div className="flex items-center gap-1.5 text-slate-600">
                  <Users className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
                  <span>{event.guestCount} Guests</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Itemized Breakdown */}
        {event && (services.length > 0 || foods.length > 0) && (
          <div className="rounded-2xl border border-slate-200/80 overflow-hidden">
            <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200/80 text-xs font-extrabold text-[#172554]">
              Itemized Event Services &amp; Catering Summary
            </div>
            <div className="divide-y divide-slate-100 text-xs">
              {services.map((s: any) => (
                <div key={s.id} className="px-4 py-2.5 flex items-center justify-between gap-4">
                  <div>
                    <span className="font-bold text-[#172554]">{s.name}</span>
                    <span className="text-slate-400 ml-2">
                      (Qty: {s.quantity}
                      {s.hours ? `, ${s.hours}h` : ""}
                      {s.days ? `, ${s.days}d` : ""})
                    </span>
                  </div>
                  <span className="font-bold text-[#172554] tabular-nums">
                    ৳{Number(s.lineTotal || 0).toLocaleString()}
                  </span>
                </div>
              ))}
              {foods.map((f: any) => (
                <div key={f.id} className="px-4 py-2.5 flex items-center justify-between gap-4">
                  <div>
                    <span className="font-bold text-[#172554]">{f.name}</span>
                    <span className="text-slate-400 ml-2">({f.quantity} plates)</span>
                  </div>
                  <span className="font-bold text-[#172554] tabular-nums">
                    ৳{Number(f.lineTotal || 0).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Totals & AI Cloud Status */}
        {event && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/50 space-y-2 text-xs">
              <div className="flex items-center gap-2 font-extrabold text-emerald-800">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span>AI Photo Finder Cloud Status</span>
              </div>
              <p className="text-emerald-700 leading-relaxed">
                {event.aiCloud?.isActive
                  ? `Active (${(Number(event.aiCloud.storageLimitMB || 5000) / 1024).toFixed(1)} GB Vault unlocked automatically via paid booking milestone). Upload event photos & generate guest QR standee anytime.`
                  : "Unlocks automatically upon completing 30% Booking Advance."}
              </p>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Date-Based Service Stock Reserved</span>
              </div>
            </div>

            <div className="space-y-2 text-xs sm:text-sm bg-slate-50 rounded-2xl p-4 border border-slate-200/70 tabular-nums">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-semibold">৳{Number(event.subtotal || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>VAT &amp; Service Taxes</span>
                <span className="font-semibold">৳{Number(event.tax || 0).toLocaleString()}</span>
              </div>
              {Number(event.discount || 0) > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount</span>
                  <span className="font-semibold">
                    -৳{Number(event.discount).toLocaleString()}
                  </span>
                </div>
              )}
              <div className="flex justify-between font-extrabold text-[#172554] pt-2 border-t border-slate-200">
                <span>Event Grand Total</span>
                <span>৳{Number(event.grandTotal || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between font-extrabold text-[#E2136E]">
                <span>This Receipt Paid ({payment.method})</span>
                <span>৳{Number(payment.amount || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between font-bold text-emerald-700">
                <span>Total Paid So Far</span>
                <span>৳{Number(event.paidTotal || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between font-extrabold text-amber-700 pt-2 border-t border-slate-200">
                <span>Remaining Balance Due</span>
                <span>৳{Number(event.dueAmount || 0).toLocaleString()}</span>
              </div>
            </div>
          </div>
        )}

        {/* 3-Stage Milestone Schedule Table */}
        {schedule && (
          <div className="space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              3-Stage Event Payment Plan Status
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              {schedule.milestones.map((m: any) => (
                <div
                  key={m.key}
                  className={`p-3.5 rounded-2xl border ${
                    m.status === "PAID"
                      ? "border-emerald-200 bg-emerald-50/50"
                      : m.status === "PARTIAL"
                      ? "border-amber-200 bg-amber-50/50"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-[#172554]">{m.percentage}%</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                        m.status === "PAID"
                          ? "bg-emerald-100 text-emerald-700"
                          : m.status === "PARTIAL"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {m.status}
                    </span>
                  </div>
                  <p className="font-bold text-[#172554] mt-1">{m.label}</p>
                  <p className="text-slate-600 tabular-nums mt-0.5">
                    ৳{Number(m.paidPortion).toLocaleString()} / ৳{Number(m.amount).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Transaction History on this Event */}
        {history.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Event Payment History
            </h3>
            <div className="rounded-2xl border border-slate-200 overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">Invoice</th>
                    <th className="py-2.5 px-3">Stage</th>
                    <th className="py-2.5 px-3">Method</th>
                    <th className="py-2.5 px-3">TrxID</th>
                    <th className="py-2.5 px-3 text-right">Amount</th>
                    <th className="py-2.5 px-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 tabular-nums">
                  {history.map((h: any) => (
                    <tr key={h.id}>
                      <td className="py-2 px-3 font-mono font-semibold text-[#172554]">
                        {h.invoiceNo || h.paymentNo}
                      </td>
                      <td className="py-2 px-3">{MILESTONE_LABELS[h.milestone] || h.milestone}</td>
                      <td className="py-2 px-3">{h.method}</td>
                      <td className="py-2 px-3 font-mono text-slate-500">{h.gatewayTxnId || "—"}</td>
                      <td className="py-2 px-3 text-right font-bold text-[#172554]">
                        ৳{Number(h.amount).toLocaleString()}
                      </td>
                      <td className="py-2 px-3 text-right font-bold text-emerald-700">
                        {h.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
