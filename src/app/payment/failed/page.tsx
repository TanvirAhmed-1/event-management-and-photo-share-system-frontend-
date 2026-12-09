"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useGetPaymentReceiptQuery,
  useInitiateBkashPaymentMutation,
} from "@/redux/features/payment/paymentApi";
import Container from "@/components/shared/Container";
import { XCircle, RefreshCw, ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";

function PaymentFailedContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paymentId = searchParams.get("paymentId") || "";
  const status = searchParams.get("status") || "cancelled";

  const { data } = useGetPaymentReceiptQuery(paymentId, { skip: !paymentId });
  const [initiateBkash, { isLoading }] = useInitiateBkashPaymentMutation();

  const receipt = data?.data;
  const payment = receipt?.payment;
  const event = receipt?.event;

  const handleRetry = async () => {
    if (!event?.id) {
      router.push("/dashboard/events");
      return;
    }
    try {
      const res = await initiateBkash({
        eventId: event.id,
        milestone: payment?.milestone || "ADVANCE",
      }).unwrap();
      if (res.data?.bkashURL) {
        if (res.data.bkashURL.startsWith("http")) {
          window.location.href = res.data.bkashURL;
        } else {
          router.push(res.data.bkashURL);
        }
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Could not restart bKash payment.");
    }
  };

  return (
    <Container className="py-16">
      <div className="max-w-lg mx-auto bg-white rounded-3xl border border-rose-200 p-8 text-center space-y-5 shadow-sm">
        <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto border border-rose-200">
          <XCircle className="w-9 h-9" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-2xl font-black text-[#172554]">
            {status === "cancelled" ? "Payment Cancelled" : "Payment Could Not Be Completed"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            No money was deducted from your bKash wallet. Your booking draft is saved safely and you can retry anytime.
          </p>
        </div>

        {payment && (
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-left space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-500">Invoice Ref</span>
              <span className="font-mono font-bold text-[#172554]">{payment.invoiceNo}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Attempted Amount</span>
              <span className="font-bold text-[#172554] tabular-nums">
                ৳{Number(payment.amount || 0).toLocaleString()}
              </span>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
          <Link
            href={event?.id ? `/dashboard/events/${event.id}` : "/dashboard/events"}
            className="w-full sm:flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Event</span>
          </Link>
          <button
            type="button"
            disabled={isLoading}
            onClick={handleRetry}
            className="w-full sm:flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl bg-[#E2136E] hover:bg-[#c80e60] text-white text-xs font-extrabold cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
            <span>Retry with bKash</span>
          </button>
        </div>
      </div>
    </Container>
  );
}

export default function PaymentFailedPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center text-sm font-bold text-slate-500">
          Loading payment status...
        </div>
      }
    >
      <PaymentFailedContent />
    </Suspense>
  );
}
