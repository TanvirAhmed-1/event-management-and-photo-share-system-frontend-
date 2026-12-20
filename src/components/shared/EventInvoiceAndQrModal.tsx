"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import {
  Receipt,
  QrCode,
  Printer,
  Copy,
  Check,
  ExternalLink,
  Calendar,
  MapPin,
  Users,
  Sparkles,
  ScanFace,
  ShieldCheck,
  X,
} from "lucide-react";
import toast from "react-hot-toast";

interface EventInvoiceAndQrModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialTab?: "invoice" | "qr";
  event: any;
}

/**
 * Dual-purpose Host Defense Studio Modal:
 * 1) Official Printable Event Booking Invoice (Save as PDF via browser print)
 * 2) Scannable Event Guest AI Photo Finder QR Standee (100% offline vector SVG QR)
 */
export default function EventInvoiceAndQrModal({
  open,
  onOpenChange,
  initialTab = "invoice",
  event,
}: EventInvoiceAndQrModalProps) {
  const [activeTab, setActiveTab] = useState<"invoice" | "qr">(initialTab);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
    }
  }, [open, initialTab]);

  if (!event) return null;

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://eventora.com.bd";
  const publicCode = event.eventNo || event.id;
  const guestPortalUrl = `${origin}/guest/${publicCode}`;
  const rsvpPortalUrl = `${origin}/rsvp/${publicCode}`;
  const invoiceRef =
    event.eventNo || `EVT-${String(event.id || "").slice(0, 8).toUpperCase()}`;

  const serviceTotal = (event.serviceSelections || []).reduce(
    (sum: number, s: any) => sum + Number(s.lineTotalSnapshot || 0),
    0
  );
  const foodTotal = (event.foodSelections || []).reduce(
    (sum: number, f: any) => sum + Number(f.lineTotalSnapshot || 0),
    0
  );
  const grandTotal = Number(
    event.budget?.grandTotal ||
      (event.bookingMode === "PACKAGE"
        ? Number(event.eventPackage?.basePrice || 0)
        : serviceTotal + foodTotal) ||
      0
  );
  const advanceDeposit = Math.round(grandTotal * 0.3);
  const paidAmount = Number(event.budget?.paid || 0);
  const balanceDue = Math.max(0, grandTotal - paidAmount);

  const handleCopyGuestUrl = async () => {
    try {
      await navigator.clipboard.writeText(guestPortalUrl);
      setCopied(true);
      toast.success("Guest AI Photo Finder link copied!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy link");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto p-0 rounded-3xl">
        {/* Modal Top Tab Header (hidden on print) */}
        <div className="no-print sticky top-0 z-20 flex items-center justify-between gap-3 px-5 py-3.5 bg-slate-50/95 backdrop-blur-md border-b border-slate-200 rounded-t-3xl">
          <div className="inline-flex p-1 rounded-2xl bg-slate-200/70 gap-1">
            <button
              type="button"
              onClick={() => setActiveTab("invoice")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                activeTab === "invoice"
                  ? "bg-white text-[#172554] shadow-xs"
                  : "text-slate-600 hover:text-[#172554]"
              }`}
            >
              <Receipt className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span>Booking Invoice (PDF)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("qr")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                activeTab === "qr"
                  ? "bg-white text-[#172554] shadow-xs"
                  : "text-slate-600 hover:text-[#172554]"
              }`}
            >
              <QrCode className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span>Guest QR Standee</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] hover:from-[#6D28D9] hover:to-[#5B21B6] text-white text-xs font-bold shadow-sm transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{activeTab === "invoice" ? "Print / Save PDF" : "Print QR Standee"}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="p-2 rounded-xl text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 transition cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Body Area */}
        <div className="eventora-print-area p-6 sm:p-8 bg-white">
          {activeTab === "invoice" ? (
            <div className="space-y-6">
              {/* Branded Invoice Banner */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b-2 border-[#172554]/10">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-2">
                    <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#172554] to-[#7C3AED] text-white flex items-center justify-center font-black text-sm">
                      E
                    </span>
                    <div>
                      <span className="text-lg font-extrabold text-[#172554] tracking-tight block leading-none">
                        Eventora
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#7C3AED]">
                        Event Management &amp; AI Photo SaaS
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 pt-1">
                    Official Booking Summary &amp; Tax-Free Quotation
                  </p>
                </div>

                <div className="sm:text-right space-y-1">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-extrabold uppercase">
                    <ShieldCheck className="w-3 h-3" />
                    {event.status || "CONFIRMED"}
                  </span>
                  <p className="text-xs font-mono font-bold text-[#172554]">
                    Invoice #{invoiceRef}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Issued: {new Date(event.createdAt || Date.now()).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                </div>
              </div>

              {/* Event Metadata Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs">
                <div className="space-y-1.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                    Celebration Details
                  </span>
                  <p className="font-extrabold text-sm text-[#172554]">{event.title}</p>
                  <p className="text-slate-600">
                    Category: <strong>{event.eventType?.name || "Custom Celebration"}</strong> ·{" "}
                    Mode: <strong>{event.bookingMode || "CUSTOM"}</strong>
                  </p>
                </div>
                <div className="space-y-1.5 sm:text-right">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                    Schedule &amp; Venue
                  </span>
                  <p className="text-slate-700 font-semibold">
                    {event.eventDate
                      ? new Date(event.eventDate).toLocaleDateString("en-US", {
                          weekday: "short",
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })
                      : "Date Flexible"}{" "}
                    {event.eventTime ? `· ${event.eventTime}` : ""}
                  </p>
                  <p className="text-slate-600">{event.venue || "Dhaka Metropolitan Venue"}</p>
                  <p className="font-bold text-[#7C3AED]">
                    {event.guestCount || 100} Expected Guests
                  </p>
                </div>
              </div>

              {/* Itemized Table */}
              <div className="overflow-hidden rounded-2xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#172554] text-white">
                    <tr>
                      <th className="py-2.5 px-4 font-bold">Line Item / Description</th>
                      <th className="py-2.5 px-3 font-bold text-center">Unit / Qty</th>
                      <th className="py-2.5 px-4 font-bold text-right">Amount (BDT)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {event.eventPackage && (
                      <tr className="bg-purple-50/40">
                        <td className="py-3 px-4">
                          <p className="font-extrabold text-[#172554]">
                            {event.eventPackage.name} (Curated Package)
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Base celebration bundle for {event.eventPackage.includedGuests || 100} guests
                          </p>
                        </td>
                        <td className="py-3 px-3 text-center font-semibold text-slate-600">
                          1 Bundle
                        </td>
                        <td className="py-3 px-4 text-right font-extrabold text-[#172554]">
                          ৳{Number(event.eventPackage.basePrice || 0).toLocaleString()}
                        </td>
                      </tr>
                    )}

                    {(event.serviceSelections || []).map((sel: any) => (
                      <tr key={sel.id}>
                        <td className="py-2.5 px-4">
                          <p className="font-bold text-[#172554]">
                            {sel.nameSnapshot || sel.service?.name || "Service"}
                          </p>
                          <p className="text-[10px] text-slate-400">Event Production Service</p>
                        </td>
                        <td className="py-2.5 px-3 text-center text-slate-600">
                          {sel.quantity || 1}
                          {sel.hours ? ` (${sel.hours}h)` : ""}
                          {sel.days ? ` (${sel.days}d)` : ""}
                        </td>
                        <td className="py-2.5 px-4 text-right font-bold text-[#172554]">
                          {Number(sel.lineTotalSnapshot || 0) === 0
                            ? "Included"
                            : `৳${Number(sel.lineTotalSnapshot).toLocaleString()}`}
                        </td>
                      </tr>
                    ))}

                    {(event.foodSelections || []).map((food: any) => (
                      <tr key={food.id}>
                        <td className="py-2.5 px-4">
                          <p className="font-bold text-[#172554]">
                            {food.nameSnapshot || food.foodItem?.name || "Catering Item"}
                          </p>
                          <p className="text-[10px] text-slate-400">Royal Catering Per-Plate</p>
                        </td>
                        <td className="py-2.5 px-3 text-center text-slate-600">
                          {food.quantitySnapshot || event.guestCount || 100} plates
                        </td>
                        <td className="py-2.5 px-4 text-right font-bold text-[#172554]">
                          {Number(food.lineTotalSnapshot || 0) === 0
                            ? "Included"
                            : `৳${Number(food.lineTotalSnapshot).toLocaleString()}`}
                        </td>
                      </tr>
                    ))}

                    {(event.serviceSelections?.length || 0) === 0 &&
                      (event.foodSelections?.length || 0) === 0 &&
                      !event.eventPackage && (
                        <tr>
                          <td colSpan={3} className="py-4 px-4 text-center text-slate-400">
                            Custom Event Booking — Total Budget Locked
                          </td>
                        </tr>
                      )}
                  </tbody>
                </table>
              </div>

              {/* Totals Breakdown */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-end justify-between gap-4 pt-2">
                <div className="p-3.5 rounded-2xl bg-purple-50/70 border border-purple-100 text-[11px] text-slate-600 max-w-sm space-y-1">
                  <p className="font-extrabold text-[#172554] inline-flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-[#7C3AED]" />
                    <span>Included Platform Perks</span>
                  </p>
                  <p>
                    AI Face-Match Guest Photo Portal &amp; QR Table Standee access included for{" "}
                    <strong>{event.title}</strong>.
                  </p>
                </div>

                <div className="w-full sm:w-64 space-y-2 text-xs">
                  <div className="flex items-center justify-between text-slate-500">
                    <span>Estimated Total</span>
                    <span className="font-bold text-[#172554]">
                      ৳{grandTotal.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-500">
                    <span>Booking Deposit (30%)</span>
                    <span className="font-bold text-slate-700">
                      ৳{advanceDeposit.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-500">
                    <span>Total Paid Verified</span>
                    <span className="font-bold text-emerald-700">
                      ৳{paidAmount.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-500">
                    <span>Remaining Balance Due</span>
                    <span className="font-bold text-amber-700">
                      ৳{balanceDue.toLocaleString()}
                    </span>
                  </div>
                  <div className="pt-2 border-t-2 border-[#172554]/15 flex items-center justify-between">
                    <span className="text-sm font-extrabold text-[#172554]">Grand Total</span>
                    <span className="text-lg font-black text-[#7C3AED]">
                      ৳{grandTotal.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Guest AI Photo Finder Luxury Table QR Standee */
            <div className="flex flex-col items-center space-y-5">
              <div className="w-full max-w-md rounded-3xl overflow-hidden border-2 border-[#F5B942]/60 shadow-xl bg-white">
                {/* Standee Royal Top Header */}
                <div className="bg-gradient-to-br from-[#172554] via-[#1E1B4B] to-[#6D28D9] text-white px-6 py-6 text-center space-y-2">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[#F5B942] text-[10px] font-extrabold uppercase tracking-wider">
                    <ScanFace className="w-3.5 h-3.5" />
                    <span>Eventora AI Photo Share</span>
                  </div>
                  <h3 className="text-xl font-extrabold tracking-tight leading-snug">
                    {event.title}
                  </h3>
                  <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-purple-200">
                    {event.eventDate && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#F5B942]" />
                        {new Date(event.eventDate).toLocaleDateString()}
                      </span>
                    )}
                    {event.venue && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#F5B942]" />
                        {event.venue}
                      </span>
                    )}
                  </div>
                </div>

                {/* Scannable QR Centerpiece */}
                <div className="px-6 py-7 flex flex-col items-center text-center space-y-4 bg-gradient-to-b from-purple-50/40 to-white">
                  <div className="p-4 rounded-3xl bg-white border-2 border-purple-200 shadow-lg">
                    <QRCodeSVG
                      value={guestPortalUrl}
                      size={200}
                      level="H"
                      fgColor="#172554"
                      bgColor="#FFFFFF"
                    />
                  </div>

                  <div className="space-y-1 max-w-xs">
                    <p className="text-sm font-extrabold text-[#172554]">
                      Find Your Event Photos in 2 Seconds!
                    </p>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Scan this QR code with your phone camera, snap a quick selfie, and instantly download all high-resolution photos featuring you.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-purple-100 text-[#7C3AED] text-[11px] font-mono font-extrabold">
                      Code: {publicCode}
                    </span>
                    {event.galleryPin && (
                      <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-200 text-[11px] font-mono font-extrabold">
                        PIN: {event.galleryPin}
                      </span>
                    )}
                  </div>

                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-[11px] font-mono text-slate-600 break-all">
                    <Users className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
                    <span>{guestPortalUrl}</span>
                  </div>
                </div>
              </div>

              {/* Action Controls (hidden on print) */}
              <div className="no-print flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyGuestUrl}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200 text-[#6D28D9] text-xs font-bold transition cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? "Copied Link!" : "Copy Photo Link"}</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(rsvpPortalUrl);
                      toast.success("Public RSVP link copied!");
                    } catch {
                      toast.error("Could not copy RSVP link");
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold transition cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy RSVP Link</span>
                </button>
                <Link
                  href={`/guest/${publicCode}`}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#172554] hover:bg-[#1e3a8a] text-white text-xs font-bold transition"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Live Guest Portal</span>
                </Link>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
