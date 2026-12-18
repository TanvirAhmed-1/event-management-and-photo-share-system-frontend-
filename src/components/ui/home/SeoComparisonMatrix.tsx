"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  CalendarCheck2,
  ScanFace,
  BadgeCheck,
  ArrowRight,
  Lock,
  Sparkles,
  FileCheck2,
} from "lucide-react";
import Container from "@/components/shared/Container";

const SAMPLE_BUDGETS = [
  { label: "Birthday / Social", amount: 65000 },
  { label: "Wedding Standard", amount: 150000 },
  { label: "Royal Gala", amount: 320000 },
];

const GUARANTEES = [
  {
    icon: CalendarCheck2,
    iconBg: "bg-purple-50 text-[#7C3AED]",
    title: "Live Date Stock Lock",
    desc: "Every vendor, stage, and photography slot is atomically reserved for your exact date—zero double-booking risk.",
  },
  {
    icon: BadgeCheck,
    iconBg: "bg-amber-50 text-amber-700",
    title: "Transparent BDT Pricing",
    desc: "Fixed decoration tiers and clear per-guest catering rates. Instant A4 digital invoices for every milestone.",
  },
  {
    icon: ScanFace,
    iconBg: "bg-emerald-50 text-emerald-700",
    title: "Private 0.18s AI Photo Cloud",
    desc: "Encrypted event gallery unlocked automatically upon booking. Guests find their HD photos via selfie in seconds.",
  },
];

export default function SeoComparisonMatrix() {
  const [selectedIdx, setSelectedIdx] = useState(1);
  const activeBudget = SAMPLE_BUDGETS[selectedIdx];

  const advance = Math.round(activeBudget.amount * 0.3);
  const preEvent = Math.round(activeBudget.amount * 0.5);
  const finalPay = activeBudget.amount - advance - preEvent;

  return (
    <section className="w-full py-12 lg:py-16 bg-[#F8FAFC] border-t border-slate-200/80 relative overflow-hidden">
      <Container className="space-y-9">
        {/* Editorial Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 text-[#7C3AED] text-[11px] font-bold border border-purple-200/80">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Protected Booking &amp; Milestone Escrow</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#172554] tracking-tight">
              Book With Confidence.{" "}
              <span className="text-[#7C3AED]">Celebrate Stress-Free.</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              No hidden middleman fees or unverified promises. Lock your event date
              with a 30% bKash advance, track every milestone, and unlock AI guest
              photo delivery automatically.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/guest"
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs sm:text-sm font-bold text-[#172554] transition whitespace-nowrap cursor-pointer"
            >
              <ScanFace className="w-4 h-4 text-[#7C3AED]" />
              <span>Try AI Scanner</span>
            </Link>
            <Link
              href="/events/new"
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs sm:text-sm font-bold shadow-sm shadow-[#7C3AED]/20 transition whitespace-nowrap cursor-pointer"
            >
              <span>Plan Your Event</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Bento Showcase Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left (7 cols): Interactive 3-Stage bKash Milestone Calculator Card */}
          <div className="lg:col-span-7 bg-[#0B1228] text-white rounded-3xl p-6 sm:p-8 shadow-xl shadow-[#0B1228]/10 border border-slate-800/80 flex flex-col justify-between relative overflow-hidden">
            <div
              className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#7C3AED]/20 blur-3xl"
              aria-hidden="true"
            />

            <div className="relative z-10 space-y-6">
              {/* Top Row: Title + bKash Pill */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#F5B942]">
                    3-Stage Payment Protection
                  </span>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mt-0.5">
                    Pay Only As Your Event Progresses
                  </h3>
                </div>

                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E2136E]/15 border border-[#E2136E]/40 text-pink-300 text-[11px] font-bold">
                  <Lock className="w-3 h-3" />
                  <span>bKash Verified</span>
                </span>
              </div>

              {/* Interactive Sample Budget Selector */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-400 font-medium mr-1">
                  Preview split for:
                </span>
                {SAMPLE_BUDGETS.map((item, idx) => {
                  const active = idx === selectedIdx;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => setSelectedIdx(idx)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                        active
                          ? "bg-[#7C3AED] text-white shadow-sm shadow-[#7C3AED]/30"
                          : "bg-white/8 text-slate-300 hover:bg-white/15 border border-white/10"
                      }`}
                    >
                      {item.label} · ৳{item.amount.toLocaleString()}
                    </button>
                  );
                })}
              </div>

              {/* 3 Milestone Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#F5B942]">
                      Stage 1 · 30%
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px] font-bold">
                      Locks Date
                    </span>
                  </div>
                  <div className="text-xl font-extrabold text-white">
                    ৳{advance.toLocaleString()}
                  </div>
                  <div className="text-xs font-semibold text-slate-200">
                    Booking Advance
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Reserves date stock &amp; activates AI Photo Cloud instantly.
                  </p>
                </div>

                <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#A78BFA]">
                      Stage 2 · 50%
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white/10 text-slate-300 text-[10px] font-bold">
                      3–7d Prior
                    </span>
                  </div>
                  <div className="text-xl font-extrabold text-white">
                    ৳{preEvent.toLocaleString()}
                  </div>
                  <div className="text-xs font-semibold text-slate-200">
                    Pre-Event Prep
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Confirms catering menu, floral stage, and crew dispatch.
                  </p>
                </div>

                <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                      Stage 3 · 20%
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white/10 text-slate-300 text-[10px] font-bold">
                      Event Day
                    </span>
                  </div>
                  <div className="text-xl font-extrabold text-white">
                    ৳{finalPay.toLocaleString()}
                  </div>
                  <div className="text-xs font-semibold text-slate-200">
                    Final Settlement
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Cleared upon setup completion with full HD gallery delivery.
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Trust Bar inside Dark Card */}
            <div className="relative z-10 mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
              <div className="inline-flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-[#F5B942]" />
                <span>Every payment generates an instant verified A4 PDF invoice</span>
              </div>
              <div className="inline-flex items-center gap-1.5 text-[#A78BFA] font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>bKash &amp; Office Cash Supported</span>
              </div>
            </div>
          </div>

          {/* Right (5 cols): 3 Crisp Eventora Platform Guarantees */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            {GUARANTEES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex-1 bg-white rounded-2xl border border-slate-200/85 p-5 shadow-xs hover:shadow-md hover:border-purple-200/80 transition-all flex items-start gap-4"
                >
                  <div
                    className={`w-11 h-11 rounded-xl ${item.iconBg} flex items-center justify-center shrink-0`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-base font-extrabold text-[#172554]">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}
