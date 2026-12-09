"use client";

import React from "react";
import Image from "next/image";
import {
  Trash2,
  CheckCircle,
  XCircle,
  ImageIcon,
  MapPin,
  Users,
  AlertTriangle,
  Check,
  X,
  Eye,
  Pencil,
  Package,
  Sliders,
  Wrench,
  Utensils,
  Wallet,
} from "lucide-react";
import { TableRow, TableCell } from "@/components/ui/table";
import {
  DEFAULT_EVENT_COVER,
  EventStatusDecision,
  PlatformCapacitySettings,
  getEventDateKey,
  getStatusBadgeClass,
  isPackageBooking,
} from "./eventAdminUtils";

interface EventsLedgerRowProps {
  event: any;
  dateGroups: Record<string, any[]>;
  settings: PlatformCapacitySettings;
  isUpdatingStatus: boolean;
  onInspect: (event: any) => void;
  onEdit: (event: any) => void;
  onCollectPayment: (event: any) => void;
  onStatusDecision: (event: any, status: EventStatusDecision) => void;
  onToggleActive: (eventId: string, title: string) => void;
  onDelete: (eventId: string, title: string) => void;
}

export default function EventsLedgerRow({
  event: e,
  dateGroups,
  settings,
  isUpdatingStatus,
  onInspect,
  onEdit,
  onCollectPayment,
  onStatusDecision,
  onToggleActive,
  onDelete,
}: EventsLedgerRowProps) {
  const cover = e.coverImage || e.eventType?.imageUrl || DEFAULT_EVENT_COVER;
  const dateKey = getEventDateKey(e.eventDate);
  const sameDateCount = dateKey ? dateGroups[dateKey]?.length || 0 : 0;
  const isSameDateConflict =
    settings.warnAdminOnSameDate &&
    sameDateCount > 1 &&
    e.status !== "CANCELLED";
  const isPackageMode = isPackageBooking(e);
  const srvCount =
    e._count?.serviceSelections ?? e.serviceSelections?.length ?? 0;
  const foodCount = e._count?.foodSelections ?? e.foodSelections?.length ?? 0;
  const totalBudget = Number(e.budget?.grandTotal || 0);
  const paidAmount = Number(e.budget?.paid || 0);
  const paidPercent =
    totalBudget > 0 ? Math.min(100, Math.round((paidAmount / totalBudget) * 100)) : 0;

  return (
    <TableRow className={isSameDateConflict ? "bg-amber-50/30" : undefined}>
      <TableCell className="py-3">
        <div className="flex items-center gap-3">
          <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
            {cover ? (
              <Image
                src={cover}
                alt={e.title}
                fill
                className="object-cover"
                sizes="44px"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400">
                <ImageIcon className="w-4 h-4" />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => onInspect(e)}
              className="font-bold text-[#172554] hover:text-[#7C3AED] text-left block truncate max-w-[190px] transition-colors"
            >
              {e.title}
            </button>
            <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
              <span className="inline-flex items-center gap-0.5 truncate max-w-[120px]">
                <MapPin className="w-2.5 h-2.5 text-[#7C3AED] shrink-0" />
                <span>{e.venue || "TBD"}</span>
              </span>
              <span className="inline-flex items-center gap-0.5 text-[#7C3AED] font-semibold">
                <Users className="w-2.5 h-2.5" />
                <span>{e.guestCount || 0}</span>
              </span>
            </div>
          </div>
        </div>
      </TableCell>

      <TableCell>
        <div className="space-y-1">
          {isPackageMode ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-extrabold">
              <Package className="w-2.5 h-2.5" />
              <span>PACKAGE</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-50 text-[#7C3AED] border border-purple-200 text-[10px] font-extrabold">
              <Sliders className="w-2.5 h-2.5" />
              <span>CUSTOM BUILD</span>
            </span>
          )}
          <span className="block text-[10px] text-slate-500 truncate max-w-[150px]">
            {e.eventPackage?.name || e.eventType?.name || "Custom Event"}
          </span>
        </div>
      </TableCell>

      <TableCell>
        <div className="font-extrabold text-[#172554] tabular-nums">
          {totalBudget > 0
            ? `৳${totalBudget.toLocaleString()}`
            : e.eventPackage?.basePrice
            ? `~৳${Number(e.eventPackage.basePrice).toLocaleString()}`
            : "Pending Calc"}
        </div>
        {totalBudget > 0 && (
          <span
            className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-extrabold mt-0.5 tabular-nums ${
              paidPercent >= 100
                ? "bg-emerald-50 text-emerald-700"
                : paidPercent >= 30
                ? "bg-purple-50 text-[#7C3AED]"
                : "bg-rose-50 text-rose-700"
            }`}
          >
            {paidPercent}% Paid (৳{paidAmount.toLocaleString()})
          </span>
        )}
        <div className="flex items-center gap-2 text-[10px] text-slate-500 mt-0.5">
          <span className="inline-flex items-center gap-0.5">
            <Wrench className="w-2.5 h-2.5 text-[#7C3AED]" />
            {srvCount} srv
          </span>
          <span className="inline-flex items-center gap-0.5 text-amber-700">
            <Utensils className="w-2.5 h-2.5" />
            {foodCount} food
          </span>
        </div>
      </TableCell>

      <TableCell>
        <span className="font-semibold text-slate-700 block truncate max-w-[130px]">
          {e.user?.name || "Host User"}
        </span>
        <span className="text-[10px] text-slate-400 block truncate max-w-[130px]">
          {e.user?.email || "—"}
        </span>
      </TableCell>

      <TableCell>
        <span className="font-mono text-slate-700 font-semibold block">
          {dateKey || "TBD"}
        </span>
        {isSameDateConflict && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 mt-1 rounded-full bg-amber-100 text-amber-800 border border-amber-300 text-[9px] font-extrabold">
            <AlertTriangle className="w-2.5 h-2.5" />
            <span>Same Date ({sameDateCount})</span>
          </span>
        )}
      </TableCell>

      <TableCell>
        <div className="flex flex-col items-start gap-1">
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold ${getStatusBadgeClass(
              e.status
            )}`}
          >
            {e.status || "DRAFT"}
          </span>
          <button
            type="button"
            onClick={() => onToggleActive(e.id, e.title)}
            className={`inline-flex items-center gap-1 text-[9px] font-bold ${
              e.isActive ? "text-emerald-600" : "text-red-600"
            }`}
          >
            {e.isActive ? (
              <CheckCircle className="w-2.5 h-2.5" />
            ) : (
              <XCircle className="w-2.5 h-2.5" />
            )}
            <span>{e.isActive ? "Visible" : "Hidden"}</span>
          </button>
        </div>
      </TableCell>

      <TableCell className="text-right">
        <div className="inline-flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => onInspect(e)}
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-purple-50 text-slate-600 hover:text-[#7C3AED] transition"
            title="Inspect selections & budget"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onCollectPayment(e)}
            className="p-1.5 rounded-lg bg-pink-50 hover:bg-pink-100 text-[#E2136E] transition cursor-pointer"
            title="Collect Office / Installment Payment"
          >
            <Wallet className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onEdit(e)}
            className="p-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 text-[#7C3AED] transition"
            title="Edit custom/package booking"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          {e.status !== "CONFIRMED" && (
            <button
              disabled={isUpdatingStatus}
              onClick={() => onStatusDecision(e, "CONFIRMED")}
              className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition"
              title="Accept / Approve Request"
            >
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          )}
          {e.status !== "CANCELLED" && (
            <button
              disabled={isUpdatingStatus}
              onClick={() => onStatusDecision(e, "CANCELLED")}
              className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 transition"
              title="Decline Request"
            >
              <X className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          )}
          <button
            onClick={() => onDelete(e.id, e.title)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
            title="Delete event"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </TableCell>
    </TableRow>
  );
}
