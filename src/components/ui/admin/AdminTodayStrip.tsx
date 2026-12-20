"use client";

import React from "react";
import Link from "next/link";
import { CalendarCheck, CreditCard, MessageSquareQuote, MessageSquare, ArrowRight } from "lucide-react";
import { useGetAdminEventPaymentOverviewQuery } from "@/redux/features/payment/paymentApi";
import { useGetAdminReviewsQuery } from "@/redux/features/review/reviewApi";
import { useGetAdminInquiriesQuery } from "@/redux/features/inquiry/inquiryApi";

export default function AdminTodayStrip() {
  const { data: overviewRes } = useGetAdminEventPaymentOverviewQuery(undefined);
  const { data: reviewsRes } = useGetAdminReviewsQuery();
  const { data: inquiriesRes } = useGetAdminInquiriesQuery();

  const events = overviewRes?.data?.events || [];
  const todayStr = new Date().toISOString().slice(0, 10);

  const todayEvents = events.filter(
    (e: any) => e.eventDate && String(e.eventDate).slice(0, 10) === todayStr && e.status !== "CANCELLED"
  ).length;
  const unpaidCount = Number(overviewRes?.data?.kpis?.unpaidEventsCount || 0);
  const pendingReviews = (reviewsRes?.data || []).filter((r) => r.showOnHome === false).length;
  const newInquiries = (inquiriesRes?.data || []).filter((i) => i.status === "NEW").length;

  const cards = [
    {
      label: "Events Today",
      value: todayEvents,
      href: "/admin/schedule",
      icon: CalendarCheck,
      tone: "bg-purple-50 text-[#7C3AED]",
    },
    {
      label: "Due Payments",
      value: unpaidCount,
      href: "/admin/payments",
      icon: CreditCard,
      tone: "bg-pink-50 text-[#E2136E]",
    },
    {
      label: "New Quote Inquiries",
      value: newInquiries,
      href: "/admin/inquiries",
      icon: MessageSquare,
      tone: "bg-amber-50 text-amber-700",
    },
    {
      label: "Pending Reviews",
      value: pendingReviews,
      href: "/admin/reviews",
      icon: MessageSquareQuote,
      tone: "bg-emerald-50 text-emerald-700",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <Link
            key={c.label}
            href={c.href}
            className="group bg-white rounded-2xl border border-slate-200/85 p-4 shadow-xs hover:shadow-md hover:border-purple-200 transition flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl ${c.tone} flex items-center justify-center shrink-0`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xl font-extrabold text-[#172554]">{c.value}</div>
                <div className="text-[11px] font-semibold text-slate-500">{c.label}</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-[#7C3AED] group-hover:translate-x-0.5 transition shrink-0" />
          </Link>
        );
      })}
    </div>
  );
}
