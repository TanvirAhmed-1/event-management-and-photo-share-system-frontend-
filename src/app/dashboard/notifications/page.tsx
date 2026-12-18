"use client";

import React from "react";
import Link from "next/link";
import { Bell, CheckCheck, Clock, ArrowRight } from "lucide-react";
import {
  useGetMyNotificationsQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} from "@/redux/features/notification/notificationApi";

export default function DashboardNotificationsPage() {
  const { data, isLoading } = useGetMyNotificationsQuery(50);
  const [markRead] = useMarkNotificationReadMutation();
  const [markAllRead] = useMarkAllNotificationsReadMutation();

  const items = data?.data?.items || [];
  const unreadCount = data?.data?.unreadCount || 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#172554] tracking-tight">
            Notifications &amp; Event Reminders
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Stay updated on booking confirmations, 3-stage bKash payment due dates, and AI gallery alerts.
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={() => markAllRead()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold transition cursor-pointer self-start"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Mark All Read ({unreadCount})</span>
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="p-10 text-center text-xs text-slate-400 bg-white rounded-2xl border border-slate-200/80">
          Loading notifications...
        </div>
      ) : items.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200/80 space-y-2">
          <Bell className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-[#172554]">You&apos;re all caught up!</p>
          <p className="text-xs text-slate-500">
            Booking confirmations and payment reminders will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((n) => (
            <div
              key={n.id}
              onClick={() => !n.isRead && markRead(n.id)}
              className={`p-4 rounded-2xl border transition flex items-start justify-between gap-4 cursor-pointer ${
                n.isRead
                  ? "bg-white border-slate-200/80"
                  : "bg-purple-50/50 border-purple-200"
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {!n.isRead && <span className="w-2 h-2 rounded-full bg-[#7C3AED]" />}
                  <h3 className="text-sm font-extrabold text-[#172554]">{n.title}</h3>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{n.body}</p>
                <div className="inline-flex items-center gap-1 text-[11px] text-slate-400 pt-0.5">
                  <Clock className="w-3 h-3" />
                  <span>{new Date(n.createdAt).toLocaleString()}</span>
                </div>
              </div>

              {n.link && (
                <Link
                  href={n.link}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-purple-100 text-[#7C3AED] text-xs font-bold shrink-0 transition"
                >
                  <span>Open</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
