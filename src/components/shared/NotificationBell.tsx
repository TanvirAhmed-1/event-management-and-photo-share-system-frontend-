"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck, Clock } from "lucide-react";
import { useAppSelector } from "@/redux/hook";
import {
  useGetMyNotificationsQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} from "@/redux/features/notification/notificationApi";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export default function NotificationBell() {
  const { token } = useAppSelector((state) => state.auth);
  const [open, setOpen] = useState(false);

  const { data } = useGetMyNotificationsQuery(15, {
    skip: !token,
    pollingInterval: 60000,
  });
  const [markRead] = useMarkNotificationReadMutation();
  const [markAllRead] = useMarkAllNotificationsReadMutation();

  if (!token) return null;

  const items = data?.data?.items || [];
  const unreadCount = data?.data?.unreadCount || 0;

  return (
    <Popover open={open} onOpenChange={setOpen} className="w-auto shrink-0">
      <PopoverTrigger asChild className="w-auto">
        <button
          type="button"
          aria-label="Notifications"
          className="relative w-9 h-9 rounded-full bg-slate-100 hover:bg-purple-50 text-slate-600 hover:text-[#7C3AED] flex items-center justify-center transition cursor-pointer"
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E2136E] text-white text-[10px] font-extrabold flex items-center justify-center shadow-xs">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-[min(22rem,calc(100vw-24px))] p-0 rounded-2xl overflow-hidden shadow-xl">
        <div className="px-4 py-3 bg-[#0B1228] text-white flex items-center justify-between">
          <div>
            <h4 className="text-xs font-extrabold">Notifications</h4>
            <p className="text-[10px] text-slate-400">{unreadCount} unread</p>
          </div>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={() => markAllRead()}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#F5B942] hover:underline cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark all read</span>
            </button>
          )}
        </div>

        <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 bg-white">
          {items.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">
              No notifications yet.
            </div>
          ) : (
            items.map((n) => (
              <div
                key={n.id}
                onClick={() => {
                  if (!n.isRead) markRead(n.id);
                  setOpen(false);
                }}
                className={`p-3.5 hover:bg-slate-50 transition cursor-pointer ${
                  n.isRead ? "bg-white" : "bg-purple-50/40"
                }`}
              >
                <Link href={n.link || "/dashboard/notifications"} className="block space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-bold text-[#172554] leading-snug">
                      {n.title}
                    </span>
                    {!n.isRead && (
                      <span className="w-2 h-2 rounded-full bg-[#7C3AED] shrink-0 mt-1" />
                    )}
                  </div>
                  <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                    {n.body}
                  </p>
                  <div className="inline-flex items-center gap-1 text-[10px] text-slate-400">
                    <Clock className="w-3 h-3" />
                    <span>{new Date(n.createdAt).toLocaleDateString()}</span>
                  </div>
                </Link>
              </div>
            ))
          )}
        </div>

        <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 text-center">
          <Link
            href="/dashboard/notifications"
            onClick={() => setOpen(false)}
            className="text-xs font-bold text-[#7C3AED] hover:underline"
          >
            View all notifications
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}
