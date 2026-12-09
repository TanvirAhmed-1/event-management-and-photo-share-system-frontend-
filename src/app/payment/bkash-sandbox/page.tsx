"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useExecuteBkashSandboxMutation,
  useGetPaymentReceiptQuery,
} from "@/redux/features/payment/paymentApi";
import {
  ShieldCheck,
  Smartphone,
  KeyRound,
  Lock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Sparkles,
  Loader2,
  ArrowRight,
  Copy,
  Check,
} from "lucide-react";
import toast from "react-hot-toast";

const SANDBOX_WALLET = "01770618575";
const SANDBOX_OTP = "123456";
const SANDBOX_PIN = "12121";

const MILESTONE_LABELS: Record<string, string> = {
  ADVANCE: "Booking Advance (30%)",
  PRE_EVENT: "Pre-Event Installment (50%)",
  FINAL_SETTLEMENT: "Final Settlement (20%)",
  FULL_PAYMENT: "Full Remaining Settlement",
  CUSTOM: "Event Payment",
};

function BkashSandboxContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paymentId = searchParams.get("paymentId") || "";
  const bkashPaymentId = searchParams.get("bkashPaymentId") || "";
  const invoiceNo = searchParams.get("invoiceNo") || "";

  const { data: receiptRes, isLoading: receiptLoading } = useGetPaymentReceiptQuery(
    paymentId,
    { skip: !paymentId }
  );
  const [executeSandbox, { isLoading: isExecuting }] = useExecuteBkashSandboxMutation();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [walletNumber, setWalletNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [pin, setPin] = useState("");
  const [copiedWallet, setCopiedWallet] = useState(false);

  const receipt = receiptRes?.data;
  const payment = receipt?.payment;
  const event = receipt?.event;

  const handleFillTestData = () => {
    setWalletNumber(SANDBOX_WALLET);
    setOtp(SANDBOX_OTP);
    setPin(SANDBOX_PIN);
    toast.success("Official bKash Sandbox credentials filled!");
  };

  const handleCopyWallet = async () => {
    try {
      await navigator.clipboard.writeText(SANDBOX_WALLET);
      setCopiedWallet(true);
      setTimeout(() => setCopiedWallet(false), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleStepNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      if (!/^01\d{9}$/.test(walletNumber.trim())) {
        toast.error(`Enter an 11-digit bKash number (Sandbox: ${SANDBOX_WALLET})`);
        return;
      }
      setStep(2);
      return;
    }
    if (step === 2) {
      if (otp.trim() !== SANDBOX_OTP) {
        toast.error(`Invalid Sandbox OTP. Use ${SANDBOX_OTP}`);
        return;
      }
      setStep(3);
      return;
    }
    handleExecute("CONFIRM");
  };

  const handleExecute = async (action: "CONFIRM" | "CANCEL" | "FAIL") => {
    if (!paymentId) {
      toast.error("Missing payment reference ID.");
      return;
    }

    if (action === "CONFIRM" && pin.trim() !== SANDBOX_PIN) {
      toast.error(`Invalid Sandbox PIN. Use ${SANDBOX_PIN}`);
      return;
    }

    try {
      const res = await executeSandbox({
        paymentId,
        bkashPaymentId: bkashPaymentId || payment?.bkashPaymentId || undefined,
        walletNumber: walletNumber.trim() || SANDBOX_WALLET,
        otp: otp.trim() || SANDBOX_OTP,
        pin: pin.trim() || SANDBOX_PIN,
        action,
      }).unwrap();

      if (res.data?.redirectUrl) {
        if (res.data.status === "SUCCESSFUL") {
          toast.success("bKash payment verified! Generating your official invoice...");
        }
        router.push(res.data.redirectUrl);
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "bKash sandbox transaction failed.");
    }
  };

  if (!paymentId) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-4 shadow-sm">
          <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto" />
          <h1 className="text-xl font-extrabold text-[#172554]">Invalid Checkout Session</h1>
          <p className="text-sm text-slate-500">
            No active bKash payment ID was found. Please initiate payment from your Event Dashboard.
          </p>
          <button
            type="button"
            onClick={() => router.push("/dashboard/events")}
            className="w-full min-h-[44px] rounded-xl bg-[#7C3AED] text-white text-sm font-bold cursor-pointer"
          >
            Go to My Events
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[82vh] bg-slate-100/80 py-10 px-4 flex flex-col items-center justify-center">
      <div className="max-w-lg w-full space-y-4">
        {/* Sandbox Mode Banner */}
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-[#172554] text-white text-xs shadow-sm">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#F5B942] shrink-0" />
            <span className="font-bold">bKash Tokenized Checkout • Sandbox Test Environment</span>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-white/15 font-mono text-[10px]">
            v1.2.0-beta
          </span>
        </div>

        {/* Authentic Pink bKash Checkout Modal Card */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-pink-100">
          {/* Official bKash Magenta Header */}
          <div className="bg-[#E2136E] text-white px-6 py-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-white text-[#E2136E] font-black text-base flex items-center justify-center shadow-sm">
                  bK
                </div>
                <div>
                  <p className="text-xs font-semibold text-pink-100 uppercase tracking-wider">
                    bKash Merchant Checkout
                  </p>
                  <h1 className="text-lg font-extrabold tracking-tight">Eventora Ltd.</h1>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-pink-100 font-semibold">Payable Amount</p>
                <p className="text-2xl font-black tabular-nums">
                  {receiptLoading
                    ? "..."
                    : `৳${Number(payment?.amount || 0).toLocaleString()}`}
                </p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-white/20 grid grid-cols-2 gap-2 text-[11px] text-pink-50">
              <div className="truncate">
                <span className="opacity-80">Invoice: </span>
                <span className="font-bold font-mono">
                  {payment?.invoiceNo || invoiceNo || "INV-..."}
                </span>
              </div>
              <div className="text-right truncate">
                <span className="opacity-80">Milestone: </span>
                <span className="font-bold">
                  {MILESTONE_LABELS[payment?.milestone || "ADVANCE"] || payment?.milestone}
                </span>
              </div>
              {event?.title && (
                <div className="col-span-2 truncate">
                  <span className="opacity-80">Event: </span>
                  <span className="font-bold">{event.title}</span>
                  {event.eventNo ? ` (${event.eventNo})` : ""}
                </div>
              )}
            </div>
          </div>

          {/* 3-Step Indicator */}
          <div className="px-6 pt-5 pb-2 flex items-center justify-between text-[11px] font-bold text-slate-400">
            {[
              { num: 1, label: "Wallet Number" },
              { num: 2, label: "OTP Verification" },
              { num: 3, label: "Confirm PIN" },
            ].map((s) => (
              <div
                key={s.num}
                className={`flex items-center gap-1.5 ${
                  step === s.num
                    ? "text-[#E2136E]"
                    : step > s.num
                    ? "text-emerald-600"
                    : "text-slate-400"
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-extrabold ${
                    step === s.num
                      ? "bg-[#E2136E] text-white"
                      : step > s.num
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-200 text-slate-500"
                  }`}
                >
                  {step > s.num ? <CheckCircle2 className="w-3 h-3" /> : s.num}
                </span>
                <span>{s.label}</span>
              </div>
            ))}
          </div>

          {/* Checkout Interactive Form */}
          <form onSubmit={handleStepNext} className="p-6 space-y-5">
            {step === 1 && (
              <div className="space-y-2.5">
                <label className="text-xs font-extrabold text-[#172554] flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-[#E2136E]" />
                  <span>Your bKash Account Number</span>
                </label>
                <input
                  type="tel"
                  required
                  value={walletNumber}
                  onChange={(e) => setWalletNumber(e.target.value)}
                  placeholder="e.g. 01770618575"
                  className="w-full h-12 px-4 rounded-xl border-2 border-slate-200 focus:border-[#E2136E] focus:outline-none text-base font-bold tracking-wider tabular-nums"
                />
                <p className="text-[11px] text-slate-500">
                  By proceeding, you agree to bKash Tokenized Sandbox terms.
                </p>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-2.5">
                <label className="text-xs font-extrabold text-[#172554] flex items-center gap-1.5">
                  <KeyRound className="w-4 h-4 text-[#E2136E]" />
                  <span>Enter 6-Digit Verification Code (OTP)</span>
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="123456"
                  className="w-full h-12 px-4 rounded-xl border-2 border-slate-200 focus:border-[#E2136E] focus:outline-none text-center text-xl font-black tracking-[0.35em] tabular-nums"
                />
                <p className="text-[11px] text-slate-500 text-center">
                  OTP sent to sandbox wallet <span className="font-bold">{walletNumber}</span>
                </p>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-2.5">
                <label className="text-xs font-extrabold text-[#172554] flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-[#E2136E]" />
                  <span>Enter 5-Digit bKash PIN</span>
                </label>
                <input
                  type="password"
                  required
                  maxLength={5}
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="•••••"
                  className="w-full h-12 px-4 rounded-xl border-2 border-slate-200 focus:border-[#E2136E] focus:outline-none text-center text-xl font-black tracking-[0.4em]"
                />
                <p className="text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 text-center font-semibold">
                  Confirming unlocks your event status &amp; AI Photo Finder Cloud!
                </p>
              </div>
            )}

            {/* Primary Action Buttons */}
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                disabled={isExecuting}
                onClick={() => handleExecute("CANCEL")}
                className="flex-1 min-h-[46px] rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
              >
                Close / Cancel
              </button>
              <button
                type="submit"
                disabled={isExecuting || receiptLoading}
                className="flex-[1.5] min-h-[46px] rounded-xl bg-[#E2136E] hover:bg-[#c80e60] text-white text-sm font-extrabold shadow-lg shadow-pink-500/25 inline-flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
              >
                {isExecuting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : step < 3 ? (
                  <>
                    <span>Proceed</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirm Payment</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Sandbox Developer / Viva Demo Helper */}
          <div className="bg-pink-50/70 border-t border-pink-100 px-6 py-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold text-[#E2136E] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Sandbox Test Credentials</span>
              </span>
              <button
                type="button"
                onClick={handleFillTestData}
                className="px-3 py-1 rounded-lg bg-[#E2136E] text-white text-[11px] font-bold hover:bg-[#c80e60] transition cursor-pointer"
              >
                Auto-Fill All
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2 text-[11px]">
              <button
                type="button"
                onClick={handleCopyWallet}
                className="p-2 rounded-xl bg-white border border-pink-200/80 text-left hover:border-[#E2136E] transition cursor-pointer"
              >
                <span className="text-slate-400 block">Wallet</span>
                <span className="font-mono font-bold text-[#172554] inline-flex items-center gap-1">
                  {SANDBOX_WALLET}
                  {copiedWallet ? (
                    <Check className="w-3 h-3 text-emerald-600" />
                  ) : (
                    <Copy className="w-3 h-3 text-slate-400" />
                  )}
                </span>
              </button>
              <div className="p-2 rounded-xl bg-white border border-pink-200/80">
                <span className="text-slate-400 block">OTP</span>
                <span className="font-mono font-bold text-[#172554]">{SANDBOX_OTP}</span>
              </div>
              <div className="p-2 rounded-xl bg-white border border-pink-200/80">
                <span className="text-slate-400 block">PIN</span>
                <span className="font-mono font-bold text-[#172554]">{SANDBOX_PIN}</span>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                disabled={isExecuting}
                onClick={() => handleExecute("FAIL")}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Simulate Failed Transaction</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BkashSandboxPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center text-sm font-bold text-slate-500">
          Loading bKash Sandbox Checkout...
        </div>
      }
    >
      <BkashSandboxContent />
    </Suspense>
  );
}
