"use client";

import Link from "next/link";
import {
  Camera,
  Copy,
  ExternalLink,
  Calendar,
  Trash2,
  MapPin,
  Users,
  Package,
  Wrench,
  Utensils,
  Pencil,
  Wallet,
  Clock,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  formatEventStatusLabel,
  getEventCountdownText,
} from "@/components/ui/events/EventLifecycleStepper";

interface EventPoolCardProps {
  event: any;
  onDelete: (id: string, title: string) => void;
  onEdit?: (event: any) => void;
}

export default function EventPoolCard({
  event,
  onDelete,
  onEdit,
}: EventPoolCardProps) {
  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      const shareUrl = `${window.location.origin}/guest/${event.id}`;
      navigator.clipboard.writeText(shareUrl);
      toast.success("Guest scanner link copied to clipboard!");
    }
  };

  const serviceCount =
    event.serviceSelections?.length ?? event._count?.serviceSelections ?? 0;
  const foodCount =
    event.foodSelections?.length ?? event._count?.foodSelections ?? 0;
  const grandTotal = event.budget?.grandTotal
    ? Number(event.budget.grandTotal)
    : 0;
  const paidAmount = event.budget?.paid ? Number(event.budget.paid) : 0;
  const paidPct =
    grandTotal > 0 ? Math.min(100, Math.round((paidAmount / grandTotal) * 100)) : 0;
  const advanceRequired = Math.round(grandTotal * 0.3);
  const needsAdvance =
    event.status !== "CANCELLED" &&
    event.status !== "COMPLETED" &&
    grandTotal > 0 &&
    paidAmount < advanceRequired - 0.5;
  const countdown = getEventCountdownText(event.eventDate, event.status);
  const isLockedStatus =
    event.status === "CANCELLED" || event.status === "COMPLETED";

  return (
    <div className="flex flex-col justify-between bg-white rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-xl hover:border-purple-200 transition-all duration-300 overflow-hidden p-6">
      <div>
        {/* Badges Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {event.eventType?.name && (
              <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-[#7C3AED] text-[10px] font-extrabold">
                {event.eventType.name}
              </span>
            )}
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                event.status === "CONFIRMED" || event.status === "COMPLETED"
                  ? "bg-emerald-50 text-emerald-700"
                  : event.status === "BOOKING_IN_PROGRESS"
                  ? "bg-amber-50 text-amber-800"
                  : event.status === "CANCELLED"
                  ? "bg-rose-50 text-rose-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {formatEventStatusLabel(event.status)}
            </span>
          </div>

          <div className="inline-flex items-center gap-1">
            {onEdit && !isLockedStatus && (
              <button
                type="button"
                onClick={() => onEdit(event)}
                className="text-slate-500 hover:text-[#7C3AED] hover:bg-purple-50 p-1.5 rounded-lg transition cursor-pointer"
                title="Edit event & custom services"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onDelete(event.id, event.title)}
              className="text-slate-400 hover:text-red-600 hover:bg-red-50 p-1.5 rounded-lg transition cursor-pointer"
              title="Delete event"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <h3 className="text-base font-extrabold text-[#172554] line-clamp-1">
          {event.title}
        </h3>

        {/* Package or Custom Builder Info */}
        <div className="mt-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 font-bold text-[#172554] min-w-0">
              <Package className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
              <span className="truncate">
                {event.eventPackage?.name ||
                  (event.bookingMode === "PACKAGE"
                    ? "Curated Package"
                    : "Custom Built Package")}
              </span>
            </span>
            {grandTotal > 0 && (
              <span className="font-extrabold text-[#7C3AED] tabular-nums shrink-0">
                ৳{grandTotal.toLocaleString()}
              </span>
            )}
          </div>

          {grandTotal > 0 && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 tabular-nums">
                <span>Paid: ৳{paidAmount.toLocaleString()}</span>
                <span>{paidPct}% Settled</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    paidPct >= 100
                      ? "bg-emerald-500"
                      : paidAmount >= advanceRequired - 0.5
                      ? "bg-[#7C3AED]"
                      : "bg-[#E2136E]"
                  }`}
                  style={{ width: `${paidPct}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Wrench className="w-3 h-3 text-[#7C3AED]" />
              {serviceCount} Services
            </span>
            <span className="inline-flex items-center gap-1">
              <Utensils className="w-3 h-3 text-amber-600" />
              {foodCount} Dishes
            </span>
          </div>
        </div>

        <div className="mt-3 space-y-1.5 text-xs text-slate-500">
          {event.eventDate && (
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#7C3AED]" />
                <span>{new Date(event.eventDate).toLocaleDateString()}</span>
              </span>
              {countdown && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#7C3AED] bg-purple-50 px-2 py-0.5 rounded-full">
                  <Clock className="w-2.5 h-2.5" />
                  <span>{countdown}</span>
                </span>
              )}
            </div>
          )}
          {event.venue && (
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span className="truncate">{event.venue}</span>
            </div>
          )}
          {event.guestCount && (
            <div className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span>{event.guestCount} Guests</span>
            </div>
          )}
          <div className="flex items-center gap-1.5">
            <Camera className="w-3.5 h-3.5 text-[#F5B942]" />
            <span className="font-semibold text-slate-700">
              {event._count?.photos ?? 0} photos uploaded
            </span>
          </div>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition cursor-pointer"
            title="Copy Guest Scanner Link"
          >
            <Copy className="w-3.5 h-3.5 text-slate-400" />
            <span>Guest Link</span>
          </button>

          {onEdit && !isLockedStatus && (
            <button
              type="button"
              onClick={() => onEdit(event)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-purple-200 bg-purple-50/70 hover:bg-purple-100 text-[#7C3AED] text-xs font-bold transition cursor-pointer"
            >
              <Pencil className="w-3 h-3" />
              <span>Edit</span>
            </button>
          )}
        </div>

        <Link
          href={`/dashboard/events/${event.id}`}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-white text-xs font-bold transition shadow-xs ${
            needsAdvance
              ? "bg-[#E2136E] hover:bg-[#c80e60]"
              : "bg-[#7C3AED] hover:bg-[#6D28D9]"
          }`}
        >
          {needsAdvance ? (
            <>
              <Wallet className="w-3.5 h-3.5" />
              <span>Pay 30% Advance</span>
            </>
          ) : (
            <>
              <span>Manage</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </>
          )}
        </Link>
      </div>
    </div>
  );
}
