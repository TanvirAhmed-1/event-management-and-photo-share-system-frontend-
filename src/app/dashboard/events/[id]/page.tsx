"use client";

import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  useGetEventByIdQuery,
  useCancelEventMutation,
} from "@/redux/features/event/eventApi";
import { useGetEventGuestsQuery } from "@/redux/features/guest/guestApi";
import { useGetPhotosByEventQuery, useUploadPhotosMutation, useDeletePhotoMutation } from "@/redux/features/photo/photoApi";
import { useReprocessEventMutation } from "@/redux/features/ai/aiApi";
import { useAppSelector } from "@/redux/hook";
import { useState } from "react";
import {
  ArrowLeft,
  Upload,
  Download,
  Trash2,
  Calendar,
  FileImage,
  ImageIcon,
  ShieldCheck,
  Sparkles,
  Package,
  Wrench,
  Utensils,
  Users,
  MapPin,
  Receipt,
  Pencil,
  QrCode,
  XCircle,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import FileUpload from "@/components/FileUpload";
import DeleteConfirmDialog from "@/components/shared/DeleteConfirmDialog";
import CreateEventSheet from "@/components/shared/CreateEventSheet";
import EventInvoiceAndQrModal from "@/components/shared/EventInvoiceAndQrModal";
import EventMilestonePaymentCard from "@/components/ui/payment/EventMilestonePaymentCard";
import EventLifecycleStepper, {
  formatEventStatusLabel,
} from "@/components/ui/events/EventLifecycleStepper";
import EventPlanningChecklist from "@/components/ui/events/EventPlanningChecklist";
import EventGuestManager from "@/components/ui/guests/EventGuestManager";
import EventGateCheckIn from "@/components/ui/guests/EventGateCheckIn";
import ReviewModal from "@/app/dashboard/ReviewModal";
import toast from "react-hot-toast";
import Link from "next/link";

export default function EventDetail() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = useAppSelector((state) => state.auth.token);

  const initialTabParam = searchParams.get("tab");
  const [activeSection, setActiveSection] = useState<"overview" | "guests" | "checkin">(
    initialTabParam === "guests"
      ? "guests"
      : initialTabParam === "checkin"
      ? "checkin"
      : "overview"
  );

  const { data: eventResponse, isLoading: eventLoading, refetch: refetchEvent } = useGetEventByIdQuery(id);
  const { data: guestsPreviewRes } = useGetEventGuestsQuery({ eventId: id }, { skip: !id });
  const { data: photosResponse, isLoading: photosLoading, refetch: refetchPhotos } = useGetPhotosByEventQuery(id);
  const [uploadPhotos, { isLoading: uploadLoading }] = useUploadPhotosMutation();
  const [deletePhoto] = useDeletePhotoMutation();
  const [reprocessEvent, { isLoading: reprocessLoading }] = useReprocessEventMutation();
  const [cancelEvent, { isLoading: isCancelling }] = useCancelEventMutation();

  const [uploadOpen, setUploadOpen] = useState(false);
  const [editBookingOpen, setEditBookingOpen] = useState(false);
  const [docModalOpen, setDocModalOpen] = useState(false);
  const [docModalTab, setDocModalTab] = useState<"invoice" | "qr">("invoice");
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [reviewOpen, setReviewOpen] = useState(false);

  const event = eventResponse?.data || null;
  const photos = photosResponse?.data || [];
  const isLockedStatus =
    event?.status === "CANCELLED" || event?.status === "COMPLETED";

  const handleConfirmCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cancelReason.trim().length < 3) {
      toast.error("Please provide a brief cancellation reason (at least 3 characters).");
      return;
    }
    try {
      const res = await cancelEvent({ id, reason: cancelReason.trim() }).unwrap();
      toast.success(
        res?.message || "Event cancelled and reserved service stock released!"
      );
      setCancelOpen(false);
      setCancelReason("");
      refetchEvent();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to cancel event.");
    }
  };

  const handleReprocess = async () => {
    if (photos.length === 0) {
      toast.error("No photos available in this event pool!");
      return;
    }

    try {
      toast.loading("Scanning photos for faces with AI models...", { id: "reprocess-toast" });
      const res = await reprocessEvent(id).unwrap();
      if (res.success) {
        toast.success(
          `AI Face Scan finished! Scanned ${res.data.processedCount}/${res.data.totalPhotos} photos, detected ${res.data.totalFacesDetected} faces!`,
          { id: "reprocess-toast", duration: 5000 }
        );
        refetchPhotos();
        refetchEvent();
      }
    } catch (err: any) {
      toast.error(
        err?.data?.message || "Failed to start AI Face Scan. Check that backend AI service is active.",
        { id: "reprocess-toast", duration: 5000 }
      );
    }
  };

  const handleUploadPhotos = async (files: File[]) => {
    const formData = new FormData();
    formData.append("eventId", id);
    files.forEach((file) => {
      formData.append("photos", file);
    });

    try {
      toast.loading("Uploading and embedding photo coordinates...", { id: "upload-toast" });
      const res = await uploadPhotos(formData).unwrap();
      if (res.success) {
        toast.success(res?.message || "Photos uploaded successfully!", { id: "upload-toast" });
        setUploadOpen(false);
        refetchEvent();
        refetchPhotos();
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to upload photos. Check storage quota.", { id: "upload-toast" });
    }
  };

  const [deletePhotoId, setDeletePhotoId] = useState<string | null>(null);
  const [isDeletingPhoto, setIsDeletingPhoto] = useState(false);

  const handleDeletePhoto = (photoId: string) => {
    setDeletePhotoId(photoId);
  };

  const confirmDeletePhoto = async () => {
    if (!deletePhotoId) return;
    setIsDeletingPhoto(true);
    try {
      await deletePhoto(deletePhotoId).unwrap();
      toast.success("Photo deleted successfully!");
      setDeletePhotoId(null);
      refetchEvent();
      refetchPhotos();
    } catch (err: any) {
      toast.error("Failed to delete photo.");
    } finally {
      setIsDeletingPhoto(false);
    }
  };

  const handleDownloadZip = async () => {
    if (photos.length === 0) {
      toast.error("No photos available to download!");
      return;
    }

    try {
      toast.loading("Preparing ZIP archive...", { id: "zip-toast" });
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
      const response = await fetch(`${baseUrl}/photos/event/${id}/download-zip`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error("Download stream failed.");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${event?.title || "Eventora-Photos"}.zip`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success("ZIP download started!", { id: "zip-toast" });
    } catch (err: any) {
      toast.error("Failed to stream ZIP.", { id: "zip-toast" });
    }
  };

  const totalEventSize = photos.reduce((acc: number, p: any) => acc + (p.sizeMB || 0), 0);

  return (
    <div className="max-w-[1200px] mx-auto space-y-8">
      {/* Breadcrumb Navigation */}
      <Link
        href="/dashboard/events"
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-[#7C3AED] transition group"
      >
        <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
        <span>Back to My Events</span>
      </Link>

        {/* Event Header Banner */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/80 shadow-xs">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 text-[#7C3AED] text-[11px] font-bold border border-purple-200 mb-2">
              <Calendar className="w-3.5 h-3.5" />
              <span>Event Photo Pool</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172554] tracking-tight">
              {event?.title || "Event Gallery"}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-500 mt-2">
              <span>{photos.length} Total Photos</span>
              <span>•</span>
              <span>
                {totalEventSize >= 1000
                  ? `${(totalEventSize / 1000).toFixed(2)} GB`
                  : `${totalEventSize.toFixed(1)} MB`}{" "}
                Used
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setDocModalTab("invoice");
                setDocModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[#172554] text-xs font-bold transition shadow-2xs cursor-pointer"
            >
              <Receipt className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span>Invoice (PDF)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setDocModalTab("qr");
                setDocModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition shadow-2xs cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5 text-emerald-600" />
              <span>Guest QR Standee</span>
            </button>

            {!isLockedStatus && (
              <button
                type="button"
                onClick={() => setEditBookingOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-purple-200 bg-purple-50 hover:bg-purple-100 text-[#7C3AED] text-xs font-bold transition shadow-2xs cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit Booking &amp; Services</span>
              </button>
            )}

            {!isLockedStatus && (
              <button
                type="button"
                onClick={() => setCancelOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition shadow-2xs cursor-pointer"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Cancel Event</span>
              </button>
            )}

            <button
              onClick={() => setUploadOpen(!uploadOpen)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold transition shadow-xs"
            >
              <Upload className="w-4 h-4" />
              <span>{uploadOpen ? "Close Uploader" : "Upload Photos"}</span>
            </button>

            <button
              onClick={handleDownloadZip}
              disabled={photos.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#172554] hover:bg-[#1e3a8a] text-white text-xs font-bold transition shadow-xs disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>Download ZIP</span>
            </button>

            <button
              onClick={handleReprocess}
              disabled={photos.length === 0 || reprocessLoading}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold transition disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4 text-[#F5B942]" />
              <span>AI Face Scan</span>
            </button>
          </div>
        </div>

        {/* Workspace Section Tabs: Overview & Gallery | Guests & RSVP | Gate Check-In */}
        <div className="inline-flex flex-wrap p-1.5 rounded-2xl bg-white border border-slate-200/85 shadow-xs gap-1">
          <button
            type="button"
            onClick={() => setActiveSection("overview")}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
              activeSection === "overview"
                ? "bg-[#172554] text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-50 hover:text-[#172554]"
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Overview &amp; Gallery</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSection("guests")}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
              activeSection === "guests"
                ? "bg-[#7C3AED] text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-50 hover:text-[#172554]"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Guests &amp; RSVP</span>
            {(guestsPreviewRes?.data?.summary?.totalRecords ?? 0) > 0 && (
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold tabular-nums ${
                  activeSection === "guests"
                    ? "bg-white/20 text-white"
                    : "bg-purple-100 text-[#7C3AED]"
                }`}
              >
                {guestsPreviewRes?.data?.summary?.confirmedHeadcount ?? 0}/
                {guestsPreviewRes?.data?.summary?.totalInvitedHeadcount ?? 0}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveSection("checkin")}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
              activeSection === "checkin"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-50 hover:text-[#172554]"
            }`}
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>Gate Check-In</span>
            {(guestsPreviewRes?.data?.summary?.checkedInHeadcount ?? 0) > 0 && (
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold tabular-nums ${
                  activeSection === "checkin"
                    ? "bg-white/20 text-white"
                    : "bg-emerald-100 text-emerald-700"
                }`}
              >
                {guestsPreviewRes?.data?.summary?.checkedInHeadcount}
              </span>
            )}
          </button>
        </div>

        {activeSection === "guests" && (
          <EventGuestManager eventId={id} onEventUpdated={() => refetchEvent()} />
        )}

        {activeSection === "checkin" && <EventGateCheckIn eventId={id} />}

        {activeSection === "overview" && (
          <>
        {/* End-to-End Event Lifecycle Progress */}
        {event && (
          <EventLifecycleStepper
            event={event}
            onOpenReview={() => setReviewOpen(true)}
          />
        )}

        {/* Planning Checklist, Hold Countdown & Gallery Privacy PIN */}
        {event && (
          <EventPlanningChecklist event={event} onUpdated={() => refetchEvent()} />
        )}

        {/* Booked Event Package, Services, Food Catering & Budget Summary */}
        {event && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Column 1: Package & Event Schedule */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#172554]">
                  <Package className="w-4 h-4 text-[#7C3AED]" />
                  <span>
                    {event.bookingMode === "PACKAGE"
                      ? "Booked Event Package"
                      : "Custom Built Event"}
                  </span>
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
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

              <div>
                <p className="text-sm font-extrabold text-[#7C3AED]">
                  {event.eventPackage?.name ||
                    event.eventType?.name ||
                    "Custom Event Package"}
                </p>
                {event.eventNo && (
                  <p className="text-[11px] font-mono text-slate-400">
                    Booking Ref: {event.eventNo}
                  </p>
                )}
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs text-slate-600">
                {event.eventDate && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-[#7C3AED]" />
                    <span>{new Date(event.eventDate).toLocaleDateString()}</span>
                  </div>
                )}
                {event.venue && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#7C3AED]" />
                    <span>{event.venue}</span>
                  </div>
                )}
                {event.guestCount && (
                  <div className="flex items-center gap-2">
                    <Users className="w-3.5 h-3.5 text-[#7C3AED]" />
                    <span>{event.guestCount} Expected Guests</span>
                  </div>
                )}
              </div>

              {event.budget && (
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#172554]">
                    <Receipt className="w-3.5 h-3.5 text-[#7C3AED]" />
                    <span>Total Event Budget</span>
                  </span>
                  <span className="text-base font-extrabold text-[#7C3AED]">
                    ৳{Number(event.budget.grandTotal || 0).toLocaleString()}
                  </span>
                </div>
              )}
            </div>

            {/* Column 2: Selected Event Services */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#172554]">
                  <Wrench className="w-4 h-4 text-[#7C3AED]" />
                  <span>Booked Services ({event.serviceSelections?.length || 0})</span>
                </span>
              </div>

              {!event.serviceSelections || event.serviceSelections.length === 0 ? (
                <p className="text-xs text-slate-400 py-4">
                  No individual services attached.
                </p>
              ) : (
                <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {event.serviceSelections.map((sel: any) => (
                    <div
                      key={sel.id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/60 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-[#172554] truncate">
                          {sel.nameSnapshot || sel.service?.name || "Service"}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          Qty: {sel.quantity || 1}
                          {sel.hours ? ` · ${sel.hours}h` : ""}
                          {sel.days ? ` · ${sel.days}d` : ""}
                        </p>
                      </div>
                      <span className="font-bold text-[#7C3AED] shrink-0">
                        {Number(sel.lineTotalSnapshot || 0) === 0
                          ? "Included"
                          : `৳${Number(sel.lineTotalSnapshot).toLocaleString()}`}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Column 3: Selected Food & Catering Menu */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#172554]">
                  <Utensils className="w-4 h-4 text-amber-600" />
                  <span>Catering Menu ({event.foodSelections?.length || 0})</span>
                </span>
              </div>

              {!event.foodSelections || event.foodSelections.length === 0 ? (
                <p className="text-xs text-slate-400 py-4">
                  No catering dishes selected.
                </p>
              ) : (
                <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {event.foodSelections.map((food: any) => (
                    <div
                      key={food.id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/60 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-[#172554] truncate">
                          {food.nameSnapshot ||
                            food.foodItem?.name ||
                            food.foodPackage?.name ||
                            "Dish"}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {food.quantitySnapshot || event.guestCount || 100} Guests
                        </p>
                      </div>
                      <span className="font-bold text-amber-700 shrink-0">
                        {Number(food.lineTotalSnapshot || 0) === 0
                          ? "Included"
                          : `৳${Number(food.lineTotalSnapshot).toLocaleString()}`}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3-Stage Milestone Payment & bKash Sandbox Section */}
        {event && <EventMilestonePaymentCard eventId={id} />}

        {/* Upload Photos Slide-Over Sheet */}
        <Sheet open={uploadOpen} onOpenChange={setUploadOpen}>
          <SheetContent side="right" className="p-0 max-w-xl">
            <SheetHeader>
              <SheetTitle>Upload Event Photos</SheetTitle>
              <SheetDescription>
                Select or drop multiple high-resolution photos. Faces are automatically indexed for instant guest selfie matching.
              </SheetDescription>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto p-6">
              <FileUpload onUpload={handleUploadPhotos} isLoading={uploadLoading} />
            </div>
          </SheetContent>
        </Sheet>

        {/* Photo Gallery Grid */}
        <div>
          <h2 className="text-lg font-bold text-[#172554] mb-4 flex items-center gap-2">
            <FileImage className="w-5 h-5 text-[#7C3AED]" />
            Uploaded Photos ({photos.length})
          </h2>

          {photosLoading ? (
            <div className="text-center py-12 text-xs text-slate-400">Loading gallery photos...</div>
          ) : photos.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-200 p-8">
              <ImageIcon className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-[#172554]">No Photos Yet</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-5">
                Upload photos to enable AI face search for your guests.
              </p>
              <button
                onClick={() => setUploadOpen(true)}
                className="px-4 py-2 rounded-full bg-[#7C3AED] text-white text-xs font-bold hover:bg-[#6D28D9] transition"
              >
                Upload First Photos
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {photos.map((photo: any) => (
                <div
                  key={photo.id}
                  className="group relative aspect-square rounded-2xl bg-slate-100 border border-slate-200 overflow-hidden shadow-xs hover:shadow-lg transition-all"
                >
                  <img
                    src={photo.imageUrl}
                    alt="Event Snap"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                  {/* Overlay on hover */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-3">
                    <button
                      onClick={() => handleDeletePhoto(photo.id)}
                      className="self-end p-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700 transition"
                      title="Delete photo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <div className="flex items-center justify-between text-[10px] text-white font-semibold">
                      {photo.faces && photo.faces.length > 0 ? (
                        <span className="flex items-center gap-1 bg-emerald-500/80 px-2 py-0.5 rounded-full">
                          <ShieldCheck className="w-3 h-3" /> {photo.faces.length} Faces
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 bg-amber-500/80 px-2 py-0.5 rounded-full">
                          No Faces
                        </span>
                      )}
                      <span>{photo.sizeMB?.toFixed(1)} MB</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
          </>
        )}

        <DeleteConfirmDialog
          open={Boolean(deletePhotoId)}
          onOpenChange={(open) => {
            if (!open) setDeletePhotoId(null);
          }}
          title="Delete Photo?"
          description="Are you sure you want to delete this photo? Face embeddings for this photo will also be removed."
          isLoading={isDeletingPhoto}
          onConfirm={confirmDeletePhoto}
        />

        <CreateEventSheet
          open={editBookingOpen}
          onOpenChange={setEditBookingOpen}
          editingEvent={event}
          onCreated={() => {
            refetchEvent();
          }}
        />

        <EventInvoiceAndQrModal
          open={docModalOpen}
          onOpenChange={setDocModalOpen}
          initialTab={docModalTab}
          event={event}
        />

        <ReviewModal
          isOpen={reviewOpen}
          onClose={() => setReviewOpen(false)}
          eventId={event?.id}
          defaultRoleLabel={
            event?.eventType?.name
              ? `${event.eventType.name} Host`
              : "Verified Client"
          }
        />

        <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
          <DialogContent className="max-w-md rounded-3xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-rose-700">
                <XCircle className="w-5 h-5" />
                <span>Cancel Event Booking?</span>
              </DialogTitle>
              <DialogDescription>
                Cancelling immediately releases your reserved date service stock for other hosts. Any paid bKash or cash installments remain recorded in your ledger for Admin refund settlement.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleConfirmCancel} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#172554]">
                  Cancellation Reason *
                </label>
                <textarea
                  rows={3}
                  required
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="e.g. Date postponed / venue changed..."
                  className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:bg-white focus:outline-none focus:border-rose-400"
                />
              </div>
              <DialogFooter>
                <button
                  type="button"
                  onClick={() => setCancelOpen(false)}
                  className="min-h-[40px] px-4 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
                >
                  Keep Booking
                </button>
                <button
                  type="submit"
                  disabled={isCancelling}
                  className="min-h-[40px] px-5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold cursor-pointer disabled:opacity-50"
                >
                  {isCancelling ? "Cancelling..." : "Confirm Cancellation"}
                </button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
  );
}
