"use client";

import { useGetUserDashboardQuery } from "@/redux/features/user/userApi";
import {
  useGetAllEventsQuery,
  useDeleteEventMutation,
} from "@/redux/features/event/eventApi";
import { useAppSelector } from "@/redux/hook";
import { useState } from "react";
import {
  Plus,
  Camera,
  Calendar,
  HardDrive,
  Sparkles,
  ArrowRight,
  ScanFace,
  Wand2,
  QrCode,
  FolderOpen,
} from "lucide-react";
import CreateEventSheet from "@/components/shared/CreateEventSheet";
import EventPoolCard from "@/components/shared/EventPoolCard";
import DeleteConfirmDialog from "@/components/shared/DeleteConfirmDialog";
import toast from "react-hot-toast";
import Link from "next/link";

export default function Dashboard() {
  const { user } = useAppSelector((state) => state.auth);
  const { data: dashboardResponse, refetch: refetchDashboard } =
    useGetUserDashboardQuery(undefined);
  const {
    data: eventsResponse,
    isLoading: eventsLoading,
    refetch: refetchEvents,
  } = useGetAllEventsQuery(undefined);
  const [deleteEvent] = useDeleteEventMutation();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [wizardMode, setWizardMode] = useState<"PACKAGE" | "CUSTOM">("PACKAGE");
  const [editingEvent, setEditingEvent] = useState<any | null>(null);

  const dashboardData = dashboardResponse?.data || {
    profile: { name: "Organizer" },
    packageInfo: null,
    stats: {
      totalEvents: 0,
      totalPhotos: 0,
      storageLimitMB: 0,
      storageUsedMB: 0,
      remainingStorageMB: 0,
    },
  };

  const events = eventsResponse?.data || [];
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteEvent = (eventId: string, title: string) => {
    setDeleteTarget({ id: eventId, title });
  };

  const confirmDeleteEvent = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteEvent(deleteTarget.id).unwrap();
      toast.success("Event deleted successfully!");
      setDeleteTarget(null);
      refetchEvents();
      refetchDashboard();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to delete event.");
    } finally {
      setIsDeleting(false);
    }
  };

  const hasActiveStorage = Number(dashboardData.stats.storageLimitMB || 0) > 0;
  const percentUsed = hasActiveStorage
    ? Math.min(
        100,
        Math.round(
          ((dashboardData.stats.storageUsedMB || 0) /
            dashboardData.stats.storageLimitMB) *
            100
        )
      )
    : 0;

  const formatStorageLimit = (mb: number) =>
    mb >= 1024 ? `${(mb / 1024).toFixed(1)} GB` : `${mb.toFixed(0)} MB`;

  return (
    <div className="max-w-[1200px] mx-auto space-y-6 motion-preset-slide-up-sm motion-preset-fade motion-duration-500">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#172554] via-[#1E1B4B] to-[#4C1D95] p-6 sm:p-7 text-white shadow-lg border border-white/10">
        <div className="absolute -top-20 -right-16 w-64 h-64 rounded-full bg-[#7C3AED]/30 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 left-1/3 w-56 h-56 rounded-full bg-[#F5B942]/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 backdrop-blur-md text-[#F5B942] text-[11px] font-bold border border-white/15">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Host Planning Hub</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Welcome back, {user?.name || dashboardData.profile.name}
            </h1>
            <p className="text-xs sm:text-sm text-purple-100/85 leading-relaxed">
              Manage your event schedules, AI photo galleries, and guest QR access links in one place.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(
                  new CustomEvent("eventora:open-ai", {
                    detail: {
                      prompt:
                        "Amar budget ebong guest count onujayi ekta custom event plan baniye dao.",
                    },
                  })
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-300/35 text-[#FDE68A] text-xs font-bold backdrop-blur-xs transition cursor-pointer whitespace-nowrap"
            >
              <Wand2 className="w-3.5 h-3.5 text-[#F5B942]" />
              <span>AI Concierge</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setEditingEvent(null);
                setWizardMode("CUSTOM");
                setSheetOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold backdrop-blur-xs transition cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Custom Package</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setEditingEvent(null);
                setWizardMode("PACKAGE");
                setSheetOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-extrabold shadow-md shadow-black/25 border border-purple-400/30 transition cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Book Event Package</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3 KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs hover:shadow-md hover:border-purple-200 transition-all flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">
              Planned Events
            </span>
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-[#7C3AED] flex items-center justify-center border border-purple-100">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <div className="text-3xl font-black text-[#172554] tabular-nums">
              {dashboardData.stats.totalEvents}
            </div>
            <span className="text-[11px] font-semibold text-slate-400">
              Active schedules
            </span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs hover:shadow-md hover:border-amber-200 transition-all flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">
              Photos Uploaded
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
              <Camera className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <div className="text-3xl font-black text-[#172554] tabular-nums">
              {dashboardData.stats.totalPhotos}
            </div>
            <span className="text-[11px] font-semibold text-slate-400">
              AI face-indexed
            </span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs hover:shadow-md hover:border-purple-200 transition-all flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
              <span>Storage Quota</span>
              {dashboardData.packageInfo?.name && (
                <span className="px-2 py-0.5 rounded-full bg-purple-50 text-[#7C3AED] text-[10px] font-extrabold border border-purple-100">
                  {dashboardData.packageInfo.name}
                </span>
              )}
            </span>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
              <HardDrive className="w-4 h-4" />
            </div>
          </div>

          <div>
            <div className="flex items-baseline justify-between mb-2">
              <span className="text-2xl font-black text-[#172554] tabular-nums">
                {percentUsed}%
              </span>
              {hasActiveStorage ? (
                <span className="text-[11px] font-semibold text-slate-500">
                  {(dashboardData.stats.storageUsedMB || 0).toFixed(1)} MB /{" "}
                  {formatStorageLimit(dashboardData.stats.storageLimitMB)}
                </span>
              ) : (
                <Link
                  href="/services"
                  className="text-[11px] text-[#7C3AED] font-bold hover:underline"
                >
                  Unlock storage →
                </Link>
              )}
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-[#7C3AED] to-[#F5B942] h-full rounded-full transition-all duration-500"
                style={{ width: `${percentUsed}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/dashboard/events"
          className="group p-4 rounded-2xl bg-white border border-slate-200/80 hover:border-[#7C3AED]/40 shadow-2xs hover:shadow-md transition-all flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-purple-50 group-hover:bg-[#7C3AED] text-[#7C3AED] group-hover:text-white flex items-center justify-center transition-colors shrink-0">
              <FolderOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-[#172554] group-hover:text-[#7C3AED] transition-colors truncate">
                Manage Events
              </div>
              <div className="text-[11px] text-slate-500 truncate">
                Galleries, photos &amp; guest links
              </div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-[#7C3AED] group-hover:translate-x-0.5 transition shrink-0" />
        </Link>

        <Link
          href="/dashboard/storage"
          className="group p-4 rounded-2xl bg-white border border-slate-200/80 hover:border-amber-300 shadow-2xs hover:shadow-md transition-all flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-50 group-hover:bg-amber-500 text-amber-600 group-hover:text-white flex items-center justify-center transition-colors shrink-0">
              <HardDrive className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-[#172554] group-hover:text-amber-700 transition-colors truncate">
                Storage &amp; Plans
              </div>
              <div className="text-[11px] text-slate-500 truncate">
                {dashboardData.packageInfo?.name
                  ? `${dashboardData.packageInfo.name} active`
                  : "Upgrade cloud quota"}
              </div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-amber-600 group-hover:translate-x-0.5 transition shrink-0" />
        </Link>

        <Link
          href="/dashboard/scanner"
          className="group p-4 rounded-2xl bg-white border border-slate-200/80 hover:border-indigo-300 shadow-2xs hover:shadow-md transition-all flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 group-hover:bg-indigo-600 text-indigo-600 group-hover:text-white flex items-center justify-center transition-colors shrink-0">
              <ScanFace className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-[#172554] group-hover:text-indigo-700 transition-colors truncate">
                AI Face Scanner
              </div>
              <div className="text-[11px] text-slate-500 truncate">
                Share QR &amp; selfie portals
              </div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition shrink-0" />
        </Link>
      </div>

      {/* Events Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#172554]">
              My Events &amp; Galleries
            </h2>
            <p className="text-xs text-slate-500">
              Your planned celebrations and AI photo pools
            </p>
          </div>
          <Link
            href="/dashboard/events"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#7C3AED] hover:text-[#6D28D9]"
          >
            <span>View All Events</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {eventsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-2xs"
              >
                <div className="h-40 bg-slate-200 animate-pulse" />
                <div className="p-4 space-y-2.5">
                  <div className="w-2/3 h-4 rounded bg-slate-200 animate-pulse" />
                  <div className="w-1/2 h-3 rounded bg-slate-100 animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="rounded-3xl bg-white border border-dashed border-slate-300/90 p-8 sm:p-10 text-center shadow-2xs">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-50 to-indigo-50 border border-purple-100 text-[#7C3AED] flex items-center justify-center mx-auto mb-4 shadow-2xs">
              <Calendar className="w-7 h-7" />
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-[#172554]">
              No Events Planned Yet
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto mt-1.5 mb-6">
              Start planning your wedding, birthday, or corporate celebration and let guests find their photos in 2 seconds with AI.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 mb-7">
              <button
                type="button"
                onClick={() => {
                  setEditingEvent(null);
                  setWizardMode("PACKAGE");
                  setSheetOpen(true);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] hover:from-[#6D28D9] hover:to-[#5B21B6] text-white text-xs sm:text-sm font-bold shadow-md shadow-[#7C3AED]/20 transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Create Your First Event</span>
              </button>
              <Link
                href="/packages"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-200 text-[#172554] hover:text-[#7C3AED] text-xs sm:text-sm font-bold transition"
              >
                <span>Browse Packages</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="max-w-xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-5 border-t border-slate-100 text-left">
              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50/80 border border-slate-100">
                <span className="w-6 h-6 rounded-lg bg-purple-100 text-[#7C3AED] text-[11px] font-extrabold flex items-center justify-center shrink-0">
                  1
                </span>
                <span className="text-[11px] font-semibold text-slate-600">
                  Create event or book package
                </span>
              </div>
              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50/80 border border-slate-100">
                <span className="w-6 h-6 rounded-lg bg-amber-100 text-amber-700 text-[11px] font-extrabold flex items-center justify-center shrink-0">
                  2
                </span>
                <span className="text-[11px] font-semibold text-slate-600">
                  Upload photos to AI cloud
                </span>
              </div>
              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50/80 border border-slate-100">
                <span className="w-6 h-6 rounded-lg bg-indigo-100 text-indigo-700 text-[11px] font-extrabold flex items-center justify-center shrink-0">
                  <QrCode className="w-3.5 h-3.5" />
                </span>
                <span className="text-[11px] font-semibold text-slate-600">
                  Share QR for guest selfies
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {events.map((ev: any) => (
              <EventPoolCard
                key={ev.id}
                event={ev}
                onDelete={handleDeleteEvent}
                onEdit={(item) => {
                  setEditingEvent(item);
                  setSheetOpen(true);
                }}
              />
            ))}
          </div>
        )}
      </div>

      <CreateEventSheet
        open={sheetOpen}
        onOpenChange={(open) => {
          setSheetOpen(open);
          if (!open) setEditingEvent(null);
        }}
        initialMode={wizardMode}
        editingEvent={editingEvent}
        onCreated={() => {
          refetchEvents();
          refetchDashboard();
        }}
      />

      <DeleteConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete Event Pool?"
        description={`Are you sure you want to delete "${deleteTarget?.title || ""}"? All uploaded photos will be removed permanently.`}
        isLoading={isDeleting}
        onConfirm={confirmDeleteEvent}
      />
    </div>
  );
}
