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
        <div className="no-print bg-white rounded-3xl border border-emerald-200/90 shadow-md overflow-hidden">
          <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-[#7C3AED] to-[#F5B942]" />

          <div className="p-5 sm:p-7 space-y-5 bg-gradient-to-br from-emerald-50/45 via-white to-purple-50/30">
            {/* Top Status & Amount Row */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-500/20">
                  <CheckCircle2 className="w-7 h-7 sm:w-8 sm:h-8" />
                </div>

                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold">
                      <CheckCircle2 className="w-3 h-3" />
                      Payment Successful
                    </span>
                    {payment.gatewayTxnId && (
                      <span className="px-2.5 py-0.5 rounded-full bg-pink-50 text-[#E2136E] border border-pink-200 text-[11px] font-mono font-bold">
                        bKash TrxID: {payment.gatewayTxnId}
                      </span>
                    )}
                  </div>

                  <h1 className="text-2xl sm:text-3xl font-black text-[#172554] tracking-tight tabular-nums leading-tight">
                    ৳{Number(payment.amount || 0).toLocaleString()} Paid Successfully!
                  </h1>

                  <p className="text-xs sm:text-sm text-slate-600">
                    Official invoice{" "}
                    <span className="font-mono font-bold text-[#172554]">
                      {payment.invoiceNo}
                    </span>{" "}
                    has been issued to your account.
                  </p>
                </div>
              </div>

              {event?.aiCloud?.isActive && (
                <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-emerald-50 border border-emerald-200/90 text-emerald-800 shrink-0 self-start md:self-center">
                  <div className="w-8 h-8 rounded-xl bg-white border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div className="leading-tight">
                    <span className="block text-[10px] font-extrabold uppercase tracking-wider text-emerald-600">
                      Feature Activated
                    </span>
                    <span className="text-xs font-extrabold text-[#172554]">
                      AI Photo Finder Cloud Unlocked
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Action Bar */}
            <div className="pt-4 border-t border-slate-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-[11px] font-medium text-slate-500">
                Save your verified invoice PDF or jump directly to your event gallery.
              </p>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 hover:border-purple-200 text-[#172554] text-xs font-bold transition cursor-pointer shadow-2xs whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5 text-[#7C3AED]" />
                  <span>Print / Save Invoice PDF</span>
                </button>

                {schedule?.nextDueMilestone && (
                  <button
                    type="button"
                    disabled={isInitiating}
                    onClick={handlePayNextMilestone}
                    className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-[#E2136E] hover:bg-[#c80e60] text-white text-xs font-bold transition cursor-pointer shadow-sm whitespace-nowrap disabled:opacity-60"
                  >
                    <Wallet className="w-3.5 h-3.5" />
                    <span>
                      {isInitiating ? "Opening bKash..." : "Pay Next Milestone"}
                    </span>
                  </button>
                )}

                <Link
                  href={event?.id ? `/dashboard/events/${event.id}` : "/dashboard/events"}
                  className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] hover:from-[#6D28D9] hover:to-[#5B21B6] text-white text-xs font-extrabold transition shadow-md shadow-[#7C3AED]/20 whitespace-nowrap"
                >
                  <span>Manage Event &amp; Photos</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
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
