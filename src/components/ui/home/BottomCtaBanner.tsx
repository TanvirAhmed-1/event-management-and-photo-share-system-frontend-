"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, ScanFace, MessageSquare } from "lucide-react";
import Container from "@/components/shared/Container";
import RequestQuoteDialog from "@/components/shared/RequestQuoteDialog";

export default function BottomCtaBanner() {
  const [quoteOpen, setQuoteOpen] = useState(false);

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
              Book online with 30% bKash advance or request a custom quote from our senior event planners.
            </p>
          </div>

          {/* Right: Sleek CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 shrink-0">
            <Link
              href="/events/new"
              className="inline-flex items-center gap-2 min-h-[42px] px-5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs sm:text-sm font-extrabold shadow-lg shadow-[#7C3AED]/30 transition whitespace-nowrap"
            >
              <span>Start Booking Event</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={() => setQuoteOpen(true)}
              className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-xl bg-[#F5B942] hover:bg-amber-400 text-[#172554] text-xs sm:text-sm font-extrabold transition whitespace-nowrap cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Talk to Planner</span>
            </button>
            <Link
              href="/guest"
              className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs sm:text-sm font-bold transition whitespace-nowrap"
            >
              <ScanFace className="w-4 h-4 text-[#F5B942]" />
              <span>Find Photos</span>
            </Link>
          </div>
        </div>
      </Container>

      <RequestQuoteDialog open={quoteOpen} onOpenChange={setQuoteOpen} />
    </section>
  );
}
