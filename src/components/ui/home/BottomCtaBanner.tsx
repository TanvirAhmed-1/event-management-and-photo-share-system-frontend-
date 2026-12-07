"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, ScanFace } from "lucide-react";
import Container from "@/components/shared/Container";

export default function BottomCtaBanner() {
  return (
    <section className="w-full py-6 lg:py-7 bg-[#172554] text-white border-t border-white/10">
      <Container>
        <div className="flex flex-col lg:flex-row items-center justify-between gap-5">
          {/* Left: Eyebrow + Copy */}
          <div className="text-center lg:text-left space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[10px] font-extrabold uppercase tracking-wider text-purple-100">
              <Sparkles className="w-3 h-3 text-[#F5B942]" />
              <span>Start in Under 2 Minutes</span>
            </div>

            <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight leading-tight">
              Ready to Plan Your{" "}
              <span className="text-[#F5B942]">Next Event?</span>
            </h3>

            <p className="text-xs sm:text-sm text-slate-200 leading-snug">
              Join thousands of happy hosts across Bangladesh and delight every guest with instant AI selfie photo delivery.
            </p>
          </div>

          {/* Right: Sleek Dual CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <Link
              href="/events/new"
              className="inline-flex items-center gap-2 min-h-[42px] px-5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs sm:text-sm font-extrabold shadow-lg shadow-[#7C3AED]/30 transition whitespace-nowrap"
            >
              <span>Start Booking Event</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/guest"
              className="inline-flex items-center gap-2 min-h-[42px] px-5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs sm:text-sm font-bold transition whitespace-nowrap"
            >
              <ScanFace className="w-4 h-4 text-[#F5B942]" />
              <span>Find Event Photos</span>
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
