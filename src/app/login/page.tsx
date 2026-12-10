"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useLoginMutation } from "@/redux/features/auth/authApi";
import { Suspense, useState } from "react";
import { Mail, Lock, ArrowLeft, ArrowRight, ShieldCheck, Eye, EyeOff, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import LoginShowcaseSlider from "@/components/ui/auth/LoginShowcaseSlider";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get("redirect");
  const safeRedirect =
    rawRedirect && rawRedirect.startsWith("/") && !rawRedirect.startsWith("//")
      ? rawRedirect
      : null;

  const [loginUser, { isLoading }] = useLoginMutation();
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      toast.error("Please fill in both email and password!");
      return;
    }

    try {
      const response = await loginUser(formData).unwrap();
      if (response.success) {
        toast.success("Welcome back! Redirecting...");
        const role = response.data?.user?.role;
        if (safeRedirect) {
          router.push(safeRedirect);
        } else if (role === "SUPER_ADMIN" || role === "ADMIN") {
          router.push("/admin");
        } else {
          router.push("/");
        }
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Invalid email or password.");
    }
  };

  const fillSuperAdmin = () => {
    setFormData({
      email: "superadmin@weddingai.com",
      password: "superadmin12345",
    });
    toast.success("Super Admin credentials autofilled!");
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center py-8 sm:py-10 lg:py-12 px-4 sm:px-6 bg-[#F8FAFC] relative overflow-hidden">
      {/* Subtle Ambient Radial Glows */}
      <div className="pointer-events-none absolute -top-28 -left-24 w-96 h-96 rounded-full bg-[#7C3AED]/10 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-28 -right-24 w-96 h-96 rounded-full bg-[#F5B942]/10 blur-3xl" aria-hidden="true" />

      {/* Split-Screen Editorial Container */}
      <div className="relative z-10 w-full max-w-[1120px] rounded-[28px] overflow-hidden shadow-[0_24px_70px_-15px_rgba(11,18,40,0.3)] border border-slate-200/80 grid grid-cols-1 lg:grid-cols-12 bg-[#0B1228]">
        {/* Left Panel: Bespoke Image Slider */}
        <div className="lg:col-span-6">
          <LoginShowcaseSlider />
        </div>

        {/* Right Panel: Luxury Midnight Navy Login Form */}
        <div className="lg:col-span-6 bg-[#0B1228] text-white p-6 sm:p-10 lg:p-12 flex flex-col justify-between relative overflow-hidden">
          <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#7C3AED]/15 blur-3xl" aria-hidden="true" />

          {/* Top Navigation & Security Indicator */}
          <div className="relative z-10 flex items-center justify-between gap-4">
            <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition">
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </Link>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
              <Lock className="w-3.5 h-3.5 text-[#F5B942]" />
              <span>Encrypted Login</span>
            </div>
          </div>

          {/* Center Form Block */}
          <div className="relative z-10 my-auto py-6 sm:py-8 max-w-md w-full mx-auto">
            <div>
              <h1 className="font-heading text-3xl sm:text-[34px] font-extrabold text-white tracking-tight">Welcome Back</h1>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                {safeRedirect
                  ? "Sign in to continue directly to your previous destination."
                  : "Enter your credentials to access your events, bookings, and AI photo galleries."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              {/* Email Address */}
              <div className="space-y-2">
                <Label htmlFor="login-email" className="text-xs font-semibold text-slate-200">
                  Email Address
                </Label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    id="login-email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@example.com"
                    className="pl-11 h-12 rounded-xl bg-white/[0.05] border-white/15 text-white placeholder:text-slate-500 focus-visible:border-[#7C3AED] focus-visible:ring-[#7C3AED]/30 text-sm"
                    required
                  />
                </div>
              </div>

              {/* Password with Visibility Toggle */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="login-password" className="text-xs font-semibold text-slate-200">
                    Password
                  </Label>
                  <button
                    type="button"
                    onClick={() => toast("Please contact Eventora support at support@eventora.com.bd to reset your password.")}
                    className="text-[11px] font-medium text-[#A78BFA] hover:text-[#C4B5FD] hover:underline transition cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    autoComplete="current-password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="pl-11 pr-11 h-12 rounded-xl bg-white/[0.05] border-white/15 text-white placeholder:text-slate-500 focus-visible:border-[#7C3AED] focus-visible:ring-[#7C3AED]/30 text-sm"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Primary Sign In CTA */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-12 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-60 text-white text-sm font-bold shadow-lg shadow-[#7C3AED]/25 transition-all hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Quick Demo Divider & Autofill Action */}
            <div className="relative my-6 flex items-center">
              <div className="flex-grow border-t border-white/10" />
              <span className="mx-3 shrink-0 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                OR QUICK DEMO ACCESS
              </span>
              <div className="flex-grow border-t border-white/10" />
            </div>

            <button
              type="button"
              onClick={fillSuperAdmin}
              className="w-full h-11 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/12 hover:border-[#F5B942]/40 text-slate-200 text-xs font-semibold transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-[#F5B942]" />
              <span>Autofill Super Admin Credentials</span>
            </button>
          </div>

          {/* Footer Register Continuity Link */}
          <div className="relative z-10 text-center text-xs text-slate-400 pt-4 border-t border-white/10">
            Don&apos;t have an account yet?{" "}
            <Link
              href={
                safeRedirect
                  ? `/register?redirect=${encodeURIComponent(safeRedirect)}`
                  : "/register"
              }
              className="font-bold text-[#A78BFA] hover:text-[#C4B5FD] transition"
            >
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Login() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center text-xs font-semibold text-slate-400">
          Loading Sign In...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
