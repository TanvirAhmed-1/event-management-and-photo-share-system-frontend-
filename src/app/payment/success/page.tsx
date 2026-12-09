"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useGetPaymentReceiptQuery,
  useInitiateBkashPaymentMutation,
} from "@/redux/features/payment/paymentApi";
import PaymentInvoiceSheet from "@/components/ui/payment/PaymentInvoiceSheet";
import Container from "@/components/shared/Container";
import {
  CheckCircle2,
  Printer,
  ArrowRight,
  Sparkles,
  Wallet,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import toast from "react-hot-toast";

function PaymentSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paymentId = searchParams.get("paymentId") || "";

  const { data, isLoading, error } = useGetPaymentReceiptQuery(paymentId, {
    skip: !paymentId,
  });
  const [initiateBkash, { isLoading: isInitiating }] = useInitiateBkashPaymentMutation();

  const receipt = data?.data;
  const payment = receipt?.payment;
  const event = receipt?.event;
  const schedule = receipt?.schedule;

  const handlePayNextMilestone = async () => {
    if (!event?.id || !schedule?.nextDueMilestone) return;
    try {
      const res = await initiateBkash({
        eventId: event.id,
        milestone: schedule.nextDueMilestone,
      }).unwrap();
      if (res.data?.bkashURL) {
        if (res.data.bkashURL.startsWith("http")) {
          window.location.href = res.data.bkashURL;
        } else {
          router.push(res.data.bkashURL);
        }
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to start next milestone payment.");
    }
  };

  if (!paymentId || error) {
    return (
      <Container className="py-16">
        <div className="max-w-lg mx-auto bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-4">
          <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto" />
          <h1 className="text-xl font-extrabold text-[#172554]">Invoice Not Found</h1>
          <p className="text-sm text-slate-500">
            We could not load that payment receipt. You can check all invoices inside your Event Dashboard.
          </p>
          <Link
            href="/dashboard/events"
            className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-xl bg-[#7C3AED] text-white text-sm font-bold"
          >
            Go to My Events
          </Link>
        </div>
      </Container>
    );
  }

  if (isLoading || !receipt) {
    return (
      <Container className="py-20 flex flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-[#7C3AED]" />
        <p className="text-sm font-bold">Loading verified payment invoice...</p>
      </Container>
    );
  }

  return (
    <div className="w-full bg-[#F8FAFC] min-h-[82vh] py-8 lg:py-10">
      <Container className="max-w-5xl space-y-6">
        {/* Confirmation Hero Banner (hidden when printing PDF) */}
        <div className="no-print bg-white rounded-3xl border border-emerald-200 p-6 sm:p-8 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold">
                  Payment Successful
                </span>
                {payment.gatewayTxnId && (
                  <span className="px-2.5 py-0.5 rounded-full bg-pink-50 text-[#E2136E] border border-pink-200 text-[11px] font-mono font-bold">
                    bKash TrxID: {payment.gatewayTxnId}
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-[#172554] tracking-tight tabular-nums">
                ৳{Number(payment.amount || 0).toLocaleString()} Paid Successfully!
              </h1>
              <p className="text-xs sm:text-sm text-slate-600">
                Invoice <span className="font-mono font-bold">{payment.invoiceNo}</span> has been issued.
                {event?.aiCloud?.isActive && (
                  <span className="inline-flex items-center gap-1 ml-1.5 font-bold text-emerald-700">
                    <Sparkles className="w-3.5 h-3.5" />
                    AI Photo Finder Cloud Unlocked!
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[#172554] text-xs font-extrabold transition cursor-pointer shadow-2xs"
            >
              <Printer className="w-4 h-4 text-[#7C3AED]" />
              <span>Print / Save Invoice PDF</span>
            </button>

            {schedule?.nextDueMilestone && (
              <button
                type="button"
                disabled={isInitiating}
                onClick={handlePayNextMilestone}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-[#E2136E] hover:bg-[#c80e60] text-white text-xs font-extrabold transition cursor-pointer shadow-sm"
              >
                <Wallet className="w-4 h-4" />
                <span>
                  {isInitiating ? "Opening bKash..." : "Pay Next Milestone"}
                </span>
              </button>
            )}

            <Link
              href={event?.id ? `/dashboard/events/${event.id}` : "/dashboard/events"}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-extrabold transition shadow-md shadow-[#7C3AED]/20"
            >
              <span>Manage Event &amp; Photos</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Printable A4 Official Invoice */}
        <PaymentInvoiceSheet receipt={receipt} />
      </Container>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center text-sm font-bold text-slate-500">
          Preparing your verified invoice...
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
