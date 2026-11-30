"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  useGetAllEventsQuery,
  useToggleEventActiveAdminMutation,
  useUpdateEventStatusAdminMutation,
  useDeleteEventMutation,
} from "@/redux/features/event/eventApi";
import { useGetAllEventTypesQuery } from "@/redux/features/eventType/eventTypeApi";
import { useGetPlatformSettingsQuery } from "@/redux/features/settings/settingsApi";
import {
  Calendar,
  Search,
  Trash2,
  CheckCircle,
  XCircle,
  ImageIcon,
  MapPin,
  Users,
  AlertTriangle,
  Check,
  X,
  Settings,
  Eye,
  Pencil,
  Package,
  Sliders,
  Wrench,
  Utensils,
  Mail,
  Phone,
  Building2,
  Receipt,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import DeleteConfirmDialog from "@/components/shared/DeleteConfirmDialog";
import CreateEventSheet from "@/components/shared/CreateEventSheet";
import TablePagination, { paginateItems } from "@/components/shared/TablePagination";

export default function AdminEvents() {
  const [conflictEvent, setConflictEvent] = useState<any | null>(null);
  const [overrideLoading, setOverrideLoading] = useState(false);
  const [inspectEvent, setInspectEvent] = useState<any | null>(null);
  const [editingEvent, setEditingEvent] = useState<any | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { data: eventsRes, isLoading, refetch } = useGetAllEventsQuery(undefined);
  const { data: eventTypesRes } = useGetAllEventTypesQuery({ includeInactive: true });
  const { data: settingsRes } = useGetPlatformSettingsQuery();
  const [toggleActive] = useToggleEventActiveAdminMutation();
  const [updateStatus, { isLoading: isUpdatingStatus }] = useUpdateEventStatusAdminMutation();
  const [deleteEvent] = useDeleteEventMutation();

  const [search, setSearch] = useState("");
  const [bookingModeFilter, setBookingModeFilter] = useState<"ALL" | "PACKAGE" | "CUSTOM">("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [eventTypeFilter, setEventTypeFilter] = useState<string>("ALL");
  const [currentPage, setCurrentPage] = useState(1);

  const events = useMemo(() => eventsRes?.data || [], [eventsRes]);
  const eventTypes = useMemo(() => eventTypesRes?.data || [], [eventTypesRes]);
  const settings = settingsRes?.data || {
    maxEventsPerDay: 1,
    allowSameDateRequests: true,
    warnAdminOnSameDate: true,
  };

  // Group active/non-cancelled events by YYYY-MM-DD to detect same-date conflicts
  const dateGroups = useMemo(() => {
    const map: Record<string, any[]> = {};
    for (const ev of events) {
      if (!ev.eventDate || ev.status === "CANCELLED" || ev.status === "ARCHIVED") continue;
      const dateStr = new Date(ev.eventDate).toISOString().split("T")[0];
      if (!map[dateStr]) map[dateStr] = [];
      map[dateStr].push(ev);
    }
    return map;
  }, [events]);

  const conflictDates = useMemo(() => {
    return Object.entries(dateGroups).filter(
      ([, list]) => list.length > settings.maxEventsPerDay || list.length > 1
    );
  }, [dateGroups, settings.maxEventsPerDay]);

  const handleStatusDecision = async (
    event: any,
    newStatus: "CONFIRMED" | "CANCELLED" | "PLANNING" | "DRAFT"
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
        setInspectEvent((prev: any) => (prev ? { ...prev, status: newStatus } : null));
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
      toast.success(`Event "${title}" set to ${res.data.isActive ? "ACTIVE" : "INACTIVE"}`);
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to toggle event");
    }
  };

  const handleDelete = (eventId: string, title: string) => {
    setDeleteTarget({ id: eventId, title });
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

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((e: any) => {
      const mode: "PACKAGE" | "CUSTOM" =
        e.bookingMode === "PACKAGE" || e.eventPackageId ? "PACKAGE" : "CUSTOM";
      const matchesMode = bookingModeFilter === "ALL" || mode === bookingModeFilter;
      const matchesStatus = statusFilter === "ALL" || e.status === statusFilter;
      const matchesType =
        eventTypeFilter === "ALL" || e.eventTypeId === eventTypeFilter;

      const matchesSearch =
        !q ||
        e.title?.toLowerCase().includes(q) ||
        (e.eventNo || "").toLowerCase().includes(q) ||
        (e.user?.name || "").toLowerCase().includes(q) ||
        (e.user?.email || "").toLowerCase().includes(q) ||
        (e.venue || "").toLowerCase().includes(q) ||
        (e.eventPackage?.name || "").toLowerCase().includes(q);

      return matchesMode && matchesStatus && matchesType && matchesSearch;
    });
  }, [events, search, bookingModeFilter, statusFilter, eventTypeFilter]);

  const { paginatedItems: paginatedEvents, safePage } = paginateItems(
    filtered,
    currentPage
  );

  // Quick mode summary counts
  const modeCounts = useMemo(() => {
    let pkg = 0;
    let custom = 0;
    for (const e of events) {
      if (e.bookingMode === "PACKAGE" || e.eventPackageId) pkg += 1;
      else custom += 1;
    }
    return { total: events.length, pkg, custom };
  }, [events]);

  return (
    <div className="space-y-5">
      {/* Same-Date Conflict Warning Banner */}
      {settings.warnAdminOnSameDate && conflictDates.length > 0 && (
        <div className="rounded-2xl bg-amber-50 border border-amber-300/80 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-200 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5 text-amber-700" />
            </div>
            <div>
              <h4 className="text-sm font-extrabold text-amber-950">
                Same-Date Event Conflict Alert ({conflictDates.length} Date
                {conflictDates.length > 1 ? "s" : ""})
              </h4>
              <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
                Multiple event requests share the same date (Current limit:{" "}
                <strong>{settings.maxEventsPerDay} event/day</strong>):{" "}
                {conflictDates.map(([d, list]) => `${d} (${list.length} events)`).join(" • ")}
              </p>
            </div>
          </div>

          <Link
            href="/admin/settings"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-900 hover:bg-amber-950 text-white text-xs font-bold shrink-0 transition shadow-xs"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Capacity Settings</span>
          </Link>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-[#172554] flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#7C3AED]" />
              Platform Events, Package &amp; Custom Booking Requests
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Inspect user custom builds &amp; package bookings, edit selected services or catering dishes, approve dates, and resolve conflicts.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/admin/settings"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#7C3AED] text-xs font-bold border border-purple-200 transition"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Limit: {settings.maxEventsPerDay}/day</span>
            </Link>
          </div>
        </div>

        {/* Booking Mode Tabs + Multi-Filter Toolbar */}
        <div className="flex flex-col gap-3 rounded-xl border border-slate-200/70 bg-slate-50/70 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200/80">
              <button
                type="button"
                onClick={() => {
                  setBookingModeFilter("ALL");
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  bookingModeFilter === "ALL"
                    ? "bg-[#172554] text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                All Requests ({modeCounts.total})
              </button>
              <button
                type="button"
                onClick={() => {
                  setBookingModeFilter("CUSTOM");
                  setCurrentPage(1);
                }}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  bookingModeFilter === "CUSTOM"
                    ? "bg-[#7C3AED] text-white"
                    : "text-slate-600 hover:bg-purple-50 hover:text-[#7C3AED]"
                }`}
              >
                <Sliders className="w-3 h-3" />
                <span>Custom Builds ({modeCounts.custom})</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setBookingModeFilter("PACKAGE");
                  setCurrentPage(1);
                }}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  bookingModeFilter === "PACKAGE"
                    ? "bg-amber-500 text-[#172554]"
                    : "text-slate-600 hover:bg-amber-50 hover:text-amber-800"
                }`}
              >
                <Package className="w-3 h-3" />
                <span>Package Bookings ({modeCounts.pkg})</span>
              </button>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 flex-1 sm:flex-initial justify-end">
              <div className="relative flex-1 sm:w-56 min-w-[180px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  type="text"
                  placeholder="Search event, host, venue..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="pl-9 h-9 text-xs bg-white w-full"
                />
              </div>

              <Select
                value={eventTypeFilter}
                onValueChange={(v) => {
                  setEventTypeFilter(v);
                  setCurrentPage(1);
                }}
                className="w-full sm:w-40 shrink-0"
              >
                <SelectTrigger className="h-9 text-xs bg-white">
                  <SelectValue placeholder="All Event Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Event Types</SelectItem>
                  {eventTypes.map((et: any) => (
                    <SelectItem key={et.id} value={et.id}>
                      {et.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={statusFilter}
                onValueChange={(v) => {
                  setStatusFilter(v);
                  setCurrentPage(1);
                }}
                className="w-full sm:w-36 shrink-0"
              >
                <SelectTrigger className="h-9 text-xs bg-white">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Status</SelectItem>
                  <SelectItem value="DRAFT">DRAFT</SelectItem>
                  <SelectItem value="BOOKING_IN_PROGRESS">IN PROGRESS</SelectItem>
                  <SelectItem value="CONFIRMED">CONFIRMED</SelectItem>
                  <SelectItem value="CANCELLED">CANCELLED</SelectItem>
                  <SelectItem value="COMPLETED">COMPLETED</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-y border-slate-100">
                <tr>
                  <th className="py-3 px-4">Cover &amp; Event</th>
                  <th className="py-3 px-4">Booking Mode</th>
                  <th className="py-3 px-4">Selections &amp; Budget</th>
                  <th className="py-3 px-4">Host Details</th>
                  <th className="py-3 px-4">Event Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[1, 2, 3, 4, 5].map((i) => (
                  <tr key={i}>
                    <td colSpan={7} className="py-4 px-4">
                      <div className="w-full h-8 rounded-lg bg-slate-100 animate-pulse" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400">
            No events match your current filters.
          </div>
        ) : (
          <>
            <div className="rounded-xl border border-slate-200/80 overflow-hidden">
              <Table className="text-xs">
                <TableHeader className="bg-slate-50/90">
                  <TableRow className="hover:bg-slate-50/90">
                    <TableHead className="w-[240px]">Event Details</TableHead>
                    <TableHead>Booking Mode</TableHead>
                    <TableHead>Selections &amp; Budget</TableHead>
                    <TableHead>Host</TableHead>
                    <TableHead>Event Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Review &amp; Manage</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedEvents.map((e: any) => {
                    const cover =
                      e.coverImage ||
                      e.eventType?.imageUrl ||
                      "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=400&auto=format&fit=crop";
                    const dateKey = e.eventDate
                      ? new Date(e.eventDate).toISOString().split("T")[0]
                      : null;
                    const sameDateCount = dateKey ? dateGroups[dateKey]?.length || 0 : 0;
                    const isSameDateConflict =
                      settings.warnAdminOnSameDate &&
                      sameDateCount > 1 &&
                      e.status !== "CANCELLED";
                    const isPackageMode =
                      e.bookingMode === "PACKAGE" || Boolean(e.eventPackageId);
                    const srvCount =
                      e._count?.serviceSelections ?? e.serviceSelections?.length ?? 0;
                    const foodCount =
                      e._count?.foodSelections ?? e.foodSelections?.length ?? 0;
                    const totalBudget = Number(e.budget?.grandTotal || 0);

                    return (
                      <TableRow
                        key={e.id}
                        className={isSameDateConflict ? "bg-amber-50/30" : undefined}
                      >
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
                                onClick={() => setInspectEvent(e)}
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
                          <div className="font-extrabold text-[#172554]">
                            {totalBudget > 0
                              ? `৳${totalBudget.toLocaleString()}`
                              : e.eventPackage?.basePrice
                              ? `~৳${Number(e.eventPackage.basePrice).toLocaleString()}`
                              : "Pending Calc"}
                          </div>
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
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                e.status === "CONFIRMED"
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                  : e.status === "CANCELLED"
                                  ? "bg-rose-50 text-rose-700 border border-rose-200"
                                  : "bg-amber-50 text-amber-800 border border-amber-200"
                              }`}
                            >
                              {e.status || "DRAFT"}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleToggle(e.id, e.title)}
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
                              onClick={() => setInspectEvent(e)}
                              className="p-1.5 rounded-lg bg-slate-100 hover:bg-purple-50 text-slate-600 hover:text-[#7C3AED] transition"
                              title="Inspect selections & budget"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingEvent(e)}
                              className="p-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 text-[#7C3AED] transition"
                              title="Edit custom/package booking"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            {e.status !== "CONFIRMED" && (
                              <button
                                disabled={isUpdatingStatus}
                                onClick={() => handleStatusDecision(e, "CONFIRMED")}
                                className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition"
                                title="Accept / Approve Request"
                              >
                                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                              </button>
                            )}
                            {e.status !== "CANCELLED" && (
                              <button
                                disabled={isUpdatingStatus}
                                onClick={() => handleStatusDecision(e, "CANCELLED")}
                                className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 transition"
                                title="Decline Request"
                              >
                                <X className="w-3.5 h-3.5 stroke-[2.5]" />
                              </button>
                            )}
                            <button
                              onClick={() => handleDelete(e.id, e.title)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                              title="Delete event"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
            <div className="mt-4">
              <TablePagination
                currentPage={safePage}
                totalItems={filtered.length}
                onPageChange={setCurrentPage}
              />
            </div>
          </>
        )}
      </div>

      {/* Inspect & Manage Booking Modal */}
      <Dialog
        open={Boolean(inspectEvent)}
        onOpenChange={(open) => !open && setInspectEvent(null)}
      >
        <DialogContent
          onClose={() => setInspectEvent(null)}
          className="max-w-3xl max-h-[88vh] flex flex-col overflow-hidden p-0"
        >
          <DialogHeader className="px-6 pt-5 pb-3 border-b border-slate-100 shrink-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-[#7C3AED] text-[10px] font-extrabold">
                {inspectEvent?.bookingMode === "PACKAGE" || inspectEvent?.eventPackageId
                  ? `PACKAGE: ${inspectEvent?.eventPackage?.name || "Curated"}`
                  : "CUSTOM PACKAGE BUILD"}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-mono font-bold">
                {inspectEvent?.eventNo || inspectEvent?.id?.slice(0, 8)}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                  inspectEvent?.status === "CONFIRMED"
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : inspectEvent?.status === "CANCELLED"
                    ? "bg-rose-50 text-rose-700 border border-rose-200"
                    : "bg-amber-50 text-amber-800 border border-amber-200"
                }`}
              >
                {inspectEvent?.status || "DRAFT"}
              </span>
            </div>
            <DialogTitle className="text-lg font-extrabold text-[#172554]">
              {inspectEvent?.title}
            </DialogTitle>
            <DialogDescription>
              Full itemized review of host info, selected services, package tiers, catering menu, and live budget calculation.
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className="flex-1 min-h-0 max-h-[calc(88vh-9.5rem)]">
            {inspectEvent && (
              <div className="p-5 sm:p-6 space-y-5">
                {/* Host & Event Metadata Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                      Host / Organizer Contact
                    </div>
                    <div className="text-sm font-extrabold text-[#172554]">
                      {inspectEvent.user?.name || "Host User"}
                    </div>
                    <div className="space-y-1 text-xs text-slate-600">
                      <p className="flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-[#7C3AED]" />
                        <span>{inspectEvent.user?.email || "—"}</span>
                      </p>
                      {inspectEvent.user?.phone && (
                        <p className="flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-[#7C3AED]" />
                          <span>{inspectEvent.user.phone}</span>
                        </p>
                      )}
                      {inspectEvent.user?.organization && (
                        <p className="flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-[#7C3AED]" />
                          <span>{inspectEvent.user.organization}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-200/70 space-y-2">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#7C3AED]">
                      Event Schedule &amp; Capacity
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-[10px] text-slate-400 block">Category</span>
                        <span className="font-bold text-[#172554]">
                          {inspectEvent.eventType?.name || "General"}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Guest Count</span>
                        <span className="font-bold text-[#7C3AED]">
                          {inspectEvent.guestCount || 0} Guests
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Date &amp; Time</span>
                        <span className="font-bold text-[#172554]">
                          {inspectEvent.eventDate
                            ? new Date(inspectEvent.eventDate).toISOString().split("T")[0]
                            : "TBD"}{" "}
                          {inspectEvent.eventTime ? `· ${inspectEvent.eventTime}` : ""}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Venue</span>
                        <span className="font-bold text-[#172554] truncate block">
                          {inspectEvent.venue || "TBD"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Selected Services Breakdown */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#172554] flex items-center gap-1.5">
                      <Wrench className="w-3.5 h-3.5 text-[#7C3AED]" />
                      <span>
                        Selected Services ({inspectEvent.serviceSelections?.length || 0})
                      </span>
                    </h4>
                  </div>

                  {!inspectEvent.serviceSelections ||
                  inspectEvent.serviceSelections.length === 0 ? (
                    <div className="p-4 rounded-xl border border-dashed border-slate-200 text-xs text-slate-400 text-center">
                      No custom or bundled services attached yet. Click &ldquo;Edit Booking &amp; Selections&rdquo; below to add services.
                    </div>
                  ) : (
                    <div className="rounded-xl border border-slate-200 overflow-hidden">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-[10px] font-extrabold uppercase text-slate-500">
                          <tr>
                            <th className="py-2 px-3">Service &amp; Tier</th>
                            <th className="py-2 px-3">Pricing Basis</th>
                            <th className="py-2 px-3">Qty / Duration</th>
                            <th className="py-2 px-3 text-right">Line Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {inspectEvent.serviceSelections.map((sel: any) => {
                            const matchedPkg = Array.isArray(sel.service?.packages)
                              ? sel.service.packages.find((p: any) => p.id === sel.packageId)
                              : null;
                            return (
                              <tr key={sel.id}>
                                <td className="py-2.5 px-3">
                                  <div className="font-bold text-[#172554]">
                                    {sel.nameSnapshot || sel.service?.name}
                                  </div>
                                  {matchedPkg && (
                                    <span className="inline-block mt-0.5 px-2 py-0.2 rounded bg-purple-50 text-[#7C3AED] text-[10px] font-bold">
                                      Tier: {matchedPkg.name}
                                    </span>
                                  )}
                                  {sel.includeAiAddon && (
                                    <span className="inline-flex items-center gap-0.5 ml-1 px-1.5 py-0.2 rounded bg-violet-100 text-violet-800 text-[9px] font-bold">
                                      <Sparkles className="w-2.5 h-2.5" /> AI Photo
                                    </span>
                                  )}
                                </td>
                                <td className="py-2.5 px-3 text-slate-600">
                                  ৳{Number(sel.unitPriceSnapshot || sel.service?.basePrice || 0).toLocaleString()}
                                  <span className="text-[10px] text-slate-400 block font-mono">
                                    {sel.pricingModelSnapshot || sel.service?.pricingModel}
                                  </span>
                                </td>
                                <td className="py-2.5 px-3 text-slate-600 font-semibold">
                                  Qty: {sel.quantity || 1}
                                  {sel.hours ? ` · ${sel.hours} hrs` : ""}
                                  {sel.days ? ` · ${sel.days} days` : ""}
                                </td>
                                <td className="py-2.5 px-3 text-right font-extrabold text-[#172554]">
                                  ৳{Number(sel.lineTotalSnapshot || 0).toLocaleString()}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Selected Catering Food Menu */}
                <div className="space-y-2.5">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#172554] flex items-center gap-1.5">
                    <Utensils className="w-3.5 h-3.5 text-amber-600" />
                    <span>
                      Selected Food &amp; Catering ({inspectEvent.foodSelections?.length || 0})
                    </span>
                  </h4>

                  {!inspectEvent.foodSelections ||
                  inspectEvent.foodSelections.length === 0 ? (
                    <div className="p-4 rounded-xl border border-dashed border-slate-200 text-xs text-slate-400 text-center">
                      No catering dishes selected for this event.
                    </div>
                  ) : (
                    <div className="rounded-xl border border-slate-200 overflow-hidden">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-amber-50/70 text-[10px] font-extrabold uppercase text-amber-900">
                          <tr>
                            <th className="py-2 px-3">Dish / Combo</th>
                            <th className="py-2 px-3">Rate / Person</th>
                            <th className="py-2 px-3">Servings</th>
                            <th className="py-2 px-3 text-right">Line Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {inspectEvent.foodSelections.map((f: any) => (
                            <tr key={f.id}>
                              <td className="py-2.5 px-3 font-bold text-[#172554]">
                                {f.nameSnapshot || f.foodItem?.name || f.foodPackage?.name}
                              </td>
                              <td className="py-2.5 px-3 text-slate-600">
                                ৳{Number(f.unitPriceSnapshot || f.foodItem?.pricePerPerson || 0).toLocaleString()}/guest
                              </td>
                              <td className="py-2.5 px-3 text-slate-600 font-semibold">
                                {f.quantitySnapshot || f.quantity || inspectEvent.guestCount || 0} guests
                              </td>
                              <td className="py-2.5 px-3 text-right font-extrabold text-[#172554]">
                                ৳{Number(f.lineTotalSnapshot || 0).toLocaleString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Budget Snapshot Summary */}
                {inspectEvent.budget && (
                  <div className="p-4 rounded-2xl bg-[#172554] text-white flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-2.5">
                      <Receipt className="w-5 h-5 text-[#F5B942]" />
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-purple-200 block">
                          Calculated Event Budget Total
                        </span>
                        <span className="text-xl font-black text-white">
                          ৳{Number(inspectEvent.budget.grandTotal || 0).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-purple-100">
                      <div>
                        <span className="text-[10px] text-purple-300 block">Subtotal</span>
                        <span className="font-bold">
                          ৳{Number(inspectEvent.budget.subtotal || 0).toLocaleString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-purple-300 block">Charges</span>
                        <span className="font-bold">
                          ৳{Number(inspectEvent.budget.charges || 0).toLocaleString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-purple-300 block">Tax / VAT</span>
                        <span className="font-bold">
                          ৳{Number(inspectEvent.budget.tax || 0).toLocaleString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-purple-300 block">Discount</span>
                        <span className="font-bold text-emerald-300">
                          -৳{Number(inspectEvent.budget.discount || 0).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {inspectEvent.description && (
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600">
                    <strong className="text-[#172554]">Notes:</strong> {inspectEvent.description}
                  </div>
                )}
              </div>
            )}
          </ScrollArea>

          <DialogFooter className="mt-0 px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex-wrap justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2">
              {inspectEvent?.status !== "CONFIRMED" && (
                <button
                  type="button"
                  disabled={isUpdatingStatus}
                  onClick={() => handleStatusDecision(inspectEvent, "CONFIRMED")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Approve Booking</span>
                </button>
              )}
              {inspectEvent?.status !== "CANCELLED" && (
                <button
                  type="button"
                  disabled={isUpdatingStatus}
                  onClick={() => handleStatusDecision(inspectEvent, "CANCELLED")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Decline</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const target = inspectEvent;
                  setInspectEvent(null);
                  setEditingEvent(target);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold transition shadow-xs"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit Booking &amp; Selections</span>
              </button>
              <button
                type="button"
                onClick={() => setInspectEvent(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Admin Edit Booking Wizard Sheet */}
      <CreateEventSheet
        open={Boolean(editingEvent)}
        onOpenChange={(open) => {
          if (!open) setEditingEvent(null);
        }}
        editingEvent={editingEvent}
        onCreated={() => {
          setEditingEvent(null);
          refetch();
        }}
      />

      {/* Same-Date Capacity Override Dialog */}
      <Dialog
        open={Boolean(conflictEvent)}
        onOpenChange={(open) => {
          if (!open) setConflictEvent(null);
        }}
      >
        <DialogContent onClose={() => setConflictEvent(null)}>
          <DialogHeader>
            <div className="w-11 h-11 rounded-2xl bg-amber-100 border border-amber-200 flex items-center justify-center mb-2">
              <AlertTriangle className="w-5 h-5 text-amber-700" />
            </div>
            <DialogTitle>Same-Date Capacity Warning</DialogTitle>
            <DialogDescription>
              <strong>{conflictEvent?.title}</strong> is scheduled for a date that has already reached the daily organizer limit (
              <strong>{settings.maxEventsPerDay} event/day</strong>).
            </DialogDescription>
          </DialogHeader>

          <div className="mt-3 rounded-xl bg-amber-50 border border-amber-200/80 p-3.5 text-xs text-amber-900 font-medium leading-relaxed">
            Do you want to review and grant multiple-event access on this same date?
          </div>

          <DialogFooter>
            <button
              type="button"
              onClick={() => setConflictEvent(null)}
              disabled={overrideLoading}
              className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 transition"
            >
              Keep Pending
            </button>
            <button
              type="button"
              onClick={handleConfirmOverride}
              disabled={overrideLoading}
              className="px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold shadow-sm transition disabled:opacity-50"
            >
              {overrideLoading ? "Granting Access..." : "Yes, Grant Multiple Event Access"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Event?"
        description={`Are you sure you want to permanently delete event "${deleteTarget?.title || ""}"?`}
        isLoading={isDeleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
