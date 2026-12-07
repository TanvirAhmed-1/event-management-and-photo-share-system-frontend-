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
  User,
  ArrowRight,
  ScanFace,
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

  return (
    <div className="max-w-[1200px] mx-auto space-y-8 motion-preset-slide-up-sm motion-preset-fade motion-duration-500">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200/80">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 text-[#7C3AED] text-[11px] font-bold border border-purple-200 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Host Planning Hub</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172554] tracking-tight">
            Welcome back, {user?.name || dashboardData.profile.name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage your event schedules, AI photo galleries, and guest access links.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/dashboard/profile"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white hover:bg-purple-50 border border-slate-200 hover:border-[#7C3AED]/40 text-[#172554] text-xs sm:text-sm font-bold shadow-xs transition-all"
          >
            <User className="w-4 h-4 text-[#7C3AED]" />
            <span>Profile</span>
          </Link>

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
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-xs sm:text-sm font-bold shadow-xs transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#F5B942]" />
            <span>Plan with AI Concierge</span>
          </button>

          <button
            onClick={() => {
              setEditingEvent(null);
              setWizardMode("CUSTOM");
              setSheetOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white hover:bg-purple-50 border border-purple-200 text-[#7C3AED] text-xs sm:text-sm font-bold shadow-xs transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Build Custom Package</span>
          </button>

          <button
            onClick={() => {
              setEditingEvent(null);
              setWizardMode("PACKAGE");
              setSheetOpen(true);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] hover:from-[#6D28D9] hover:to-[#5B21B6] text-white text-xs sm:text-sm font-bold shadow-md shadow-[#7C3AED]/20 transition-all hover:scale-105 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Book Event Package</span>
          </button>
        </div>
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-[#7C3AED] flex items-center justify-center shrink-0 border border-purple-200/80">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-[#172554]">
              {dashboardData.stats.totalEvents}
            </div>
            <div className="text-xs font-semibold text-slate-500">
              Planned Events
            </div>
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-[#F5B942] flex items-center justify-center shrink-0 border border-amber-200/80">
            <Camera className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-[#172554]">
              {dashboardData.stats.totalPhotos}
            </div>
            <div className="text-xs font-semibold text-slate-500">
              Photos Uploaded
            </div>
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <HardDrive className="w-4 h-4 text-[#7C3AED]" />
              Storage Quota
            </span>
            <span className="text-xs font-extrabold text-[#7C3AED]">
              {percentUsed}%
            </span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mt-3">
            <div
              className="bg-gradient-to-r from-[#7C3AED] to-[#F5B942] h-full transition-all duration-500"
              style={{ width: `${percentUsed}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] font-semibold text-slate-400 mt-2">
            <span>{(dashboardData.stats.storageUsedMB || 0).toFixed(1)} MB</span>
            {hasActiveStorage ? (
              <span>
                {dashboardData.stats.storageLimitMB >= 1024
                  ? `${(dashboardData.stats.storageLimitMB / 1024).toFixed(1)} GB Limit`
                  : `${dashboardData.stats.storageLimitMB} MB Limit`}
              </span>
            ) : (
              <Link href="/services" className="text-[#7C3AED] font-bold hover:underline">
                0 MB — Buy service to unlock →
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Quick Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/dashboard/events"
          className="group p-4 rounded-2xl bg-white border border-slate-200/80 hover:border-[#7C3AED]/50 shadow-xs hover:shadow-md transition flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-[#7C3AED] flex items-center justify-center">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-extrabold text-[#172554]">
                Manage Events
              </div>
              <div className="text-[11px] text-slate-500">
                Galleries &amp; guest links
              </div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#7C3AED] group-hover:translate-x-0.5 transition" />
        </Link>

        <Link
          href="/dashboard/storage"
          className="group p-4 rounded-2xl bg-white border border-slate-200/80 hover:border-[#7C3AED]/50 shadow-xs hover:shadow-md transition flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <HardDrive className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-extrabold text-[#172554]">
                Upgrade Storage
              </div>
              <div className="text-[11px] text-slate-500">
                {dashboardData.packageInfo?.name || "Buy service to unlock"}
              </div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#7C3AED] group-hover:translate-x-0.5 transition" />
        </Link>

        <Link
          href="/dashboard/scanner"
          className="group p-4 rounded-2xl bg-white border border-slate-200/80 hover:border-[#7C3AED]/50 shadow-xs hover:shadow-md transition flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <ScanFace className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-extrabold text-[#172554]">
                AI Face Scanner
              </div>
              <div className="text-[11px] text-slate-500">
                Share QR &amp; selfie portals
              </div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#7C3AED] group-hover:translate-x-0.5 transition" />
        </Link>
      </div>

      {/* Events Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-[#172554]">
            My Events &amp; Galleries
          </h2>
          <Link
            href="/dashboard/events"
            className="text-xs font-bold text-[#7C3AED] hover:underline"
          >
            View All Events →
          </Link>
        </div>

        {eventsLoading ? (
          <div className="text-center py-12 text-xs text-slate-400">
            Loading your events...
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-slate-200/80 p-8 shadow-xs">
            <div className="w-12 h-12 rounded-full bg-purple-50 text-[#7C3AED] flex items-center justify-center mx-auto mb-3">
              <Calendar className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#172554]">
              No Events Planned Yet
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-5">
              Start planning your wedding, birthday, or corporate celebration with Eventora.
            </p>
            <button
              onClick={() => setSheetOpen(true)}
              className="px-5 py-2.5 rounded-full bg-[#7C3AED] text-white text-xs font-bold hover:bg-[#6D28D9] transition shadow-sm"
            >
              Create Your First Event
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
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
