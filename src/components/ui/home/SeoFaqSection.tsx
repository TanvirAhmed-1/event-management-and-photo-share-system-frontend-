"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  HelpCircle,
  Sparkles,
  ShieldCheck,
  ScanFace,
  UtensilsCrossed,
  Camera,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import Container from "@/components/shared/Container";

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  icon: React.ComponentType<{ className?: string }>;
}

const FAQS: FAQItem[] = [
  {
    id: "ai-scanner",
    category: "AI Photo Finder",
    icon: ScanFace,
    question: "How does the AI face photo finder work for wedding guests?",
    answer:
      "Guests simply scan a QR code at the venue or open the event link, take or upload one quick selfie, and Eventora's neural 512-D biometric vector engine matches all photos they appear in within 0.18 seconds.",
  },
  {
    id: "services-bundle",
    category: "Event Planning",
    icon: Camera,
    question: "Can I book vendors, stage decorators, and catering together?",
    answer:
      "Yes! Eventora offers curated all-inclusive packages combining floral stage decoration, 4K cinematography, authentic Shahi Kacchi catering, sound systems, and dedicated coordinators.",
  },
  {
    id: "bangladesh-locations",
    category: "Service Areas",
    icon: Sparkles,
    question: "Which areas and cities in Bangladesh does Eventora cover?",
    answer:
      "We provide end-to-end event management, vendor coordination, and AI photo distribution across all 64 districts in Bangladesh, including Dhaka, Chittagong, Sylhet, Rajshahi, and Cox's Bazar.",
  },
  {
    id: "kacchi-catering",
    category: "Food & Catering",
    icon: UtensilsCrossed,
    question: "How does Eventora guarantee catering taste and hygiene?",
    answer:
      "Our catering partners feature master chefs specializing in traditional Shahi Mutton Kacchi, Basmati Biryani, Chicken Roast, and Borhani with customized per-person pricing and strict food safety.",
  },
  {
    id: "photo-privacy",
    category: "Security & Privacy",
    icon: ShieldCheck,
    question: "Are guest selfies and event photo pools private and secure?",
    answer:
      "Absolutely. Eventora uses zero-storage selfie matching—guest selfies are processed transiently in memory for matching and are never stored permanently.",
  },
  {
    id: "storage-plans",
    category: "Host Plans",
    icon: HelpCircle,
    question: "How do organizers unlock AI Photo Cloud storage?",
    answer:
      "AI Photo Cloud storage unlocks automatically when you book an Event Package, choose an AI Photo Service, or activate a Paid Storage Plan (5.1 GB Basic or 20.5 GB Premium) with unlimited guest selfie scans.",
  },
];

export default function SeoFaqSection() {
  const [openId, setOpenId] = useState<string>("ai-scanner");

  const toggleAccordion = (id: string) => {
    setOpenId((prev) => (prev === id ? "" : id));
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <section
      id="faq"
      className="w-full py-12 lg:py-14 bg-white border-t border-slate-200/80"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Column: Royal-Navy FAQ Highlight Card (5 cols) */}
          <div className="lg:col-span-5 rounded-2xl bg-[#172554] text-white p-6 sm:p-7 flex flex-col justify-between shadow-xl border border-white/10 space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-purple-100 text-[11px] font-bold">
                <HelpCircle className="w-3.5 h-3.5 text-[#F5B942]" />
                <span>Have Questions?</span>
              </div>

              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug">
                  Find Answers in{" "}
                  <span className="text-[#F5B942]">Our FAQ</span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-200 mt-1.5 leading-relaxed">
                  Quick answers about AI selfie matching, event packages, catering &amp; gallery security.
                </p>
              </div>

              <ul className="space-y-2 text-xs text-slate-100 pt-1">
                {[
                  "0.18s AI facial recognition photo delivery",
                  "Verified photographers, caterers & venues",
                  "Dedicated AI storage unlocked with every booking",
                ].map((pt) => (
                  <li key={pt} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#F5B942] shrink-0" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/guide"
                className="inline-flex items-center gap-1.5 min-h-[44px] px-5 rounded-xl bg-white text-[#172554] hover:bg-purple-50 text-xs sm:text-sm font-extrabold shadow-md transition whitespace-nowrap"
              >
                <span>View Full Guide</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1.5 min-h-[44px] px-5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs sm:text-sm font-bold transition whitespace-nowrap"
              >
                <span>Read Blog</span>
              </Link>
            </div>
          </div>

          {/* Right Column: Interactive Accordion FAQs (7 cols) */}
          <div className="lg:col-span-7 flex flex-col space-y-3">
            <div className="flex items-center justify-between pb-1">
              <h3 className="text-lg sm:text-xl font-extrabold text-[#172554]">
                Frequently Asked Questions
              </h3>
              <Link
                href="/guide"
                className="text-xs sm:text-sm font-bold text-[#7C3AED] hover:underline whitespace-nowrap"
              >
                View All →
              </Link>
            </div>

            <div className="space-y-2">
              {FAQS.map((faq) => {
                const isOpen = openId === faq.id;
                const Icon = faq.icon;
                return (
                  <div
                    key={faq.id}
                    className={`rounded-xl border transition-all duration-200 overflow-hidden bg-white ${
                      isOpen
                        ? "border-[#7C3AED]/50 shadow-sm ring-1 ring-[#7C3AED]/10"
                        : "border-slate-200/85 hover:border-purple-200 shadow-2xs"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleAccordion(faq.id)}
                      className="w-full text-left px-4 py-3.5 min-h-[52px] flex items-center justify-between gap-3 cursor-pointer"
                      aria-expanded={isOpen}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                            isOpen
                              ? "bg-[#7C3AED] text-white"
                              : "bg-purple-50 text-[#7C3AED]"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <h4 className="text-xs sm:text-sm font-bold text-[#172554] leading-snug">
                          {faq.question}
                        </h4>
                      </div>

                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 ${
                          isOpen
                            ? "bg-purple-100 text-[#7C3AED] rotate-180"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        <ChevronDown className="w-4 h-4" />
                      </div>
                    </button>

                    {isOpen && (
                      <div className="px-4 pb-4 pt-2 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                        <p className="pl-11">{faq.answer}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
