"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mail, Loader2, CheckCircle2, ExternalLink } from "lucide-react";
import toast from "react-hot-toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import EventoraLogo from "@/components/shared/EventoraLogo";
import { useForgotPasswordMutation } from "@/redux/features/auth/authApi";

export default function ForgotPasswordPage() {
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Please enter your account email.");
      return;
    }

    try {
      const res = await forgotPassword({ email: email.trim() }).unwrap();
      setSubmitted(true);
      if (res.data?.devResetUrl) {
        setDevResetUrl(res.data.devResetUrl);
      }
      toast.success("Password reset instructions sent!");
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to send reset instructions.");
    }
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center py-12 px-4 bg-[#F8FAFC]">
      <div className="w-full max-w-md bg-[#0B1228] text-white rounded-3xl p-8 shadow-2xl border border-slate-800 space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Sign In</span>
          </Link>
          <EventoraLogo size="sm" inverted />
        </div>

        {submitted ? (
          <div className="space-y-4 py-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-extrabold">Check Your Email</h1>
            <p className="text-xs text-slate-300 leading-relaxed">
              If an account exists for <strong className="text-white">{email}</strong>, we have sent a 30-minute password reset link.
            </p>
            {devResetUrl && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/30 text-left space-y-1.5">
                <p className="text-[11px] font-bold text-[#F5B942]">
                  Local Dev / Demo Reset Link:
                </p>
                <a
                  href={devResetUrl}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-purple-300 hover:underline break-all"
                >
                  <span>Open Reset Password Page</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">Forgot Password?</h1>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                Enter the email linked to your Eventora account and we&apos;ll send a secure reset link.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reset-email" className="text-xs font-semibold text-slate-200">
                Email Address
              </Label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  id="reset-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="auth-dark-input pl-11 h-12 rounded-xl bg-[#131C36] focus-visible:bg-[#182342] border-white/15 text-white caret-white placeholder:text-slate-400 text-sm"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
            >
              {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{isLoading ? "Sending..." : "Send Reset Link"}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
