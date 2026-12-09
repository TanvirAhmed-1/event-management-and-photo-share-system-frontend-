"use client";

import React from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";

interface EventPaymentReceiptsListProps {
  payments: any[];
  isRefunding: boolean;
  onRefund: (payment: any) => void;
}

export default function EventPaymentReceiptsList({
  payments,
  isRefunding,
  onRefund,
}: EventPaymentReceiptsListProps) {
  return (
    <div className="space-y-2">
      <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
        Recorded Payments on This Event ({payments.length})
      </h3>
      {payments.length === 0 ? (
        <p className="text-xs text-slate-400 py-3">
          No payments recorded yet for this booking.
        </p>
      ) : (
        <div className="space-y-2">
          {payments.map((p: any) => (
            <div
              key={p.id}
              className="p-3 rounded-xl border border-slate-200 bg-white flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-[#172554]">
                    {p.invoiceNo || p.paymentNo}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-purple-50 text-[#7C3AED] text-[10px] font-bold">
                    {p.milestone}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {p.method}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Trx: {p.gatewayTxnId || "PENDING"} &bull;{" "}
                  {new Date(p.paidAt || p.createdAt).toLocaleString()}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-black text-[#172554]">
                  ৳{Number(p.amount).toLocaleString()}
                </span>
                <Link
                  href={`/payment/success?paymentId=${p.id}`}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 hover:border-[#7C3AED] font-bold text-[#7C3AED]"
                >
                  Invoice
                </Link>
                {p.status === "SUCCESSFUL" && (
                  <button
                    type="button"
                    disabled={isRefunding}
                    onClick={() => onRefund(p)}
                    className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                    title="Refund payment"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
