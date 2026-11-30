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
} from "lucide-react";
import toast from "react-hot-toast";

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
    : null;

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
                event.status === "CONFIRMED"
                  ? "bg-emerald-50 text-emerald-700"
                  : event.status === "BOOKING_IN_PROGRESS"
                  ? "bg-amber-50 text-amber-800"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {event.status || "CONFIRMED"}
            </span>
          </div>

          <div className="inline-flex items-center gap-1">
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(event)}
                className="text-slate-500 hover:text-[#7C3AED] hover:bg-purple-50 p-1.5 rounded-lg transition"
                title="Edit event & custom services"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onDelete(event.id, event.title)}
              className="text-slate-400 hover:text-red-600 hover:bg-red-50 p-1.5 rounded-lg transition"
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
        <div className="mt-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 font-bold text-[#172554]">
              <Package className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span className="truncate max-w-[160px]">
                {event.eventPackage?.name ||
                  (event.bookingMode === "PACKAGE"
                    ? "Curated Package"
                    : "Custom Built Package")}
              </span>
            </span>
            {grandTotal !== null && (
              <span className="font-extrabold text-[#7C3AED]">
                ৳{grandTotal.toLocaleString()}
              </span>
            )}
          </div>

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
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span>{new Date(event.eventDate).toLocaleDateString()}</span>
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
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition"
            title="Copy Guest Scanner Link"
          >
            <Copy className="w-3.5 h-3.5 text-slate-400" />
            <span>Guest Link</span>
          </button>

          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(event)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-purple-200 bg-purple-50/70 hover:bg-purple-100 text-[#7C3AED] text-xs font-bold transition"
            >
              <Pencil className="w-3 h-3" />
              <span>Edit Booking</span>
            </button>
          )}
        </div>

        <Link
          href={`/dashboard/events/${event.id}`}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold transition shadow-xs"
        >
          <span>Details</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
