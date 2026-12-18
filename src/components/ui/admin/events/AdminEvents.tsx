"use client";

import React, { useState, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { setEventsFilter } from "@/redux/features/admin/adminSlice";
import {
  useGetAllEventsQuery,
  useToggleEventActiveAdminMutation,
  useUpdateEventStatusAdminMutation,
  useDeleteEventMutation,
} from "@/redux/features/event/eventApi";
import { useGetAllEventTypesQuery } from "@/redux/features/eventType/eventTypeApi";
import { useGetPlatformSettingsQuery } from "@/redux/features/settings/settingsApi";
import toast from "react-hot-toast";
import DeleteConfirmDialog from "@/components/shared/DeleteConfirmDialog";
import CreateEventSheet from "@/components/shared/CreateEventSheet";
import { paginateItems } from "@/components/shared/TablePagination";
import { exportRowsToCsv } from "@/lib/csvExport";
import { Download, LayoutGrid, List } from "lucide-react";
import EventsFilterStatsBar from "./EventsFilterStatsBar";
import EventsLedgerTable from "./EventsLedgerTable";
import AdminEventsKanban from "./AdminEventsKanban";
import EventInspectSheet from "./EventInspectSheet";
import EventPaymentManageSheet from "../payments/EventPaymentManageSheet";
import {
  EventConflictBanner,
  EventConflictOverrideDialog,
} from "./EventConflictDialogs";
import {
  BookingModeFilter, EventStatusDecision, buildDateGroups, filterAdminEvents, getBookingModeCounts, getConflictDates,
} from "./eventAdminUtils";

export default function AdminEvents() {
  const [viewMode, setViewMode] = useState<"TABLE" | "KANBAN">("TABLE");
  const [conflictEvent, setConflictEvent] = useState<any | null>(null);
  const [overrideLoading, setOverrideLoading] = useState(false);
  const [inspectEvent, setInspectEvent] = useState<any | null>(null);
  const [paymentEvent, setPaymentEvent] = useState<any | null>(null);
  const [editingEvent, setEditingEvent] = useState<any | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const { data: eventsRes, isLoading, refetch } = useGetAllEventsQuery(undefined);
  const { data: eventTypesRes } = useGetAllEventTypesQuery({ includeInactive: true });
  const { data: settingsRes } = useGetPlatformSettingsQuery();
  const [toggleActive] = useToggleEventActiveAdminMutation();
  const [updateStatus, { isLoading: isUpdatingStatus }] =
    useUpdateEventStatusAdminMutation();
  const [deleteEvent] = useDeleteEventMutation();

  const dispatch = useAppDispatch();
  const {
    search,
    bookingMode: bookingModeFilter,
    status: statusFilter,
    eventTypeId: eventTypeFilter,
    page: currentPage,
  } = useAppSelector((state) => state.admin.eventsFilter);

  const setSearch = (val: string) => dispatch(setEventsFilter({ search: val, page: 1 }));
  const setBookingModeFilter = (mode: BookingModeFilter) => dispatch(setEventsFilter({ bookingMode: mode, page: 1 }));
  const setStatusFilter = (val: string) => dispatch(setEventsFilter({ status: val, page: 1 }));
  const setEventTypeFilter = (val: string) => dispatch(setEventsFilter({ eventTypeId: val, page: 1 }));
  const setCurrentPage = (page: number) => dispatch(setEventsFilter({ page }));

  const events = useMemo(() => eventsRes?.data || [], [eventsRes]);
  const eventTypes = useMemo(() => eventTypesRes?.data || [], [eventTypesRes]);
  const settings = settingsRes?.data || {
    maxEventsPerDay: 1,
    allowSameDateRequests: true,
    warnAdminOnSameDate: true,
  };

  const dateGroups = useMemo(() => buildDateGroups(events), [events]);

  const conflictDates = useMemo(
    () => getConflictDates(dateGroups, settings.maxEventsPerDay),
    [dateGroups, settings.maxEventsPerDay]
  );

  const handleStatusDecision = async (
    event: any,
    newStatus: EventStatusDecision
  ) => {
    try {
      await updateStatus({
        id: event.id,
        status: newStatus,
        allowMultipleOverride: false,
      }).unwrap();
      toast.success(
        newStatus === "CONFIRMED"
          ? `Accepted "${event.title}"!`
          : `Updated "${event.title}" to ${newStatus}.`
      );
      if (inspectEvent?.id === event.id) {
        setInspectEvent((prev: any) =>
          prev ? { ...prev, status: newStatus } : null
        );
      }
      refetch();
    } catch (err: any) {
      const msg: string = err?.data?.message || "";
      if (err?.status === 409 || msg.includes("SAME_DATE_CONFLICT")) {
        setConflictEvent(event);
      } else {
        toast.error(msg || "Failed to update event status");
      }
    }
  };

  const handleConfirmOverride = async () => {
    if (!conflictEvent) return;
    setOverrideLoading(true);
    try {
      await updateStatus({
        id: conflictEvent.id,
        status: "CONFIRMED",
        allowMultipleOverride: true,
      }).unwrap();
      toast.success(`Multiple-event access granted for "${conflictEvent.title}"!`);
      setConflictEvent(null);
      refetch();
    } catch (overrideErr: any) {
      toast.error(overrideErr?.data?.message || "Failed to override conflict");
    } finally {
      setOverrideLoading(false);
    }
  };

  const handleToggle = async (eventId: string, title: string) => {
    try {
      const res = await toggleActive(eventId).unwrap();
      toast.success(
        `Event "${title}" set to ${res.data.isActive ? "ACTIVE" : "INACTIVE"}`
      );
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to toggle event");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteEvent(deleteTarget.id).unwrap();
      toast.success("Event deleted successfully!");
      if (inspectEvent?.id === deleteTarget.id) setInspectEvent(null);
      setDeleteTarget(null);
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to delete event");
    } finally {
      setIsDeleting(false);
    }
  };

  const filtered = useMemo(
    () =>
      filterAdminEvents(events, {
        search,
        bookingModeFilter,
        statusFilter,
        eventTypeFilter,
      }),
    [events, search, bookingModeFilter, statusFilter, eventTypeFilter]
  );

  const { paginatedItems: paginatedEvents, safePage } = paginateItems(
    filtered,
    currentPage
  );

  const modeCounts = useMemo(() => getBookingModeCounts(events), [events]);

  return (
    <div className="space-y-5">
      <EventConflictBanner settings={settings} conflictDates={conflictDates} />

      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div className="inline-flex p-1 rounded-xl bg-slate-100">
            <button type="button" onClick={() => setViewMode("TABLE")} className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${viewMode === "TABLE" ? "bg-white text-[#7C3AED] shadow-2xs" : "text-slate-600"}`}>
              <List className="w-3.5 h-3.5" /> Table
            </button>
            <button type="button" onClick={() => setViewMode("KANBAN")} className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${viewMode === "KANBAN" ? "bg-white text-[#7C3AED] shadow-2xs" : "text-slate-600"}`}>
              <LayoutGrid className="w-3.5 h-3.5" /> Kanban Pipeline
            </button>
          </div>
          <button
            type="button"
            onClick={() => exportRowsToCsv("eventora-events.csv", ["Title", "Status", "Date", "Guests", "Total", "Paid"], filtered.map((e: any) => [e.title, e.status, e.eventDate ? new Date(e.eventDate).toLocaleDateString() : "", e.guestCount || 0, Number(e.budget?.grandTotal || 0), Number(e.budget?.paid || 0)]))}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-[#172554] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#7C3AED]" /> Export CSV
          </button>
        </div>

        <EventsFilterStatsBar
          settings={settings}
          modeCounts={modeCounts}
          bookingModeFilter={bookingModeFilter}
          onBookingModeChange={(mode) => {
            setBookingModeFilter(mode);
            setCurrentPage(1);
          }}
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            setCurrentPage(1);
          }}
          eventTypeFilter={eventTypeFilter}
          onEventTypeFilterChange={(val) => {
            setEventTypeFilter(val);
            setCurrentPage(1);
          }}
          statusFilter={statusFilter}
          onStatusFilterChange={(val) => {
            setStatusFilter(val);
            setCurrentPage(1);
          }}
          eventTypes={eventTypes}
        />

        {viewMode === "KANBAN" ? (
          <AdminEventsKanban events={filtered} onInspect={setInspectEvent} />
        ) : (
          <EventsLedgerTable
            isLoading={isLoading}
            filteredCount={filtered.length}
            paginatedEvents={paginatedEvents}
            safePage={safePage}
            onPageChange={setCurrentPage}
            dateGroups={dateGroups}
            settings={settings}
            isUpdatingStatus={isUpdatingStatus}
            onInspect={setInspectEvent}
            onEdit={setEditingEvent}
            onCollectPayment={setPaymentEvent}
            onStatusDecision={handleStatusDecision}
            onToggleActive={handleToggle}
            onDelete={(id, title) => setDeleteTarget({ id, title })}
          />
        )}
      </div>

      <EventInspectSheet
        inspectEvent={inspectEvent}
        onClose={() => setInspectEvent(null)}
        onEdit={setEditingEvent}
        onCollectPayment={setPaymentEvent}
        onStatusDecision={handleStatusDecision}
        isUpdatingStatus={isUpdatingStatus}
      />

      <CreateEventSheet open={Boolean(editingEvent)} onOpenChange={(open) => !open && setEditingEvent(null)} editingEvent={editingEvent} onCreated={() => { setEditingEvent(null); refetch(); }} />
      <EventConflictOverrideDialog conflictEvent={conflictEvent} settings={settings} overrideLoading={overrideLoading} onClose={() => setConflictEvent(null)} onConfirmOverride={handleConfirmOverride} />
      <DeleteConfirmDialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)} title="Delete Event?" description={`Are you sure you want to permanently delete event "${deleteTarget?.title || ""}"?`} isLoading={isDeleting} onConfirm={confirmDelete} />
      <EventPaymentManageSheet open={Boolean(paymentEvent)} onOpenChange={(open) => !open && setPaymentEvent(null)} eventId={paymentEvent?.id || null} eventMeta={paymentEvent ? { ...paymentEvent, customer: paymentEvent.user } : null} />
    </div>
  );
}
