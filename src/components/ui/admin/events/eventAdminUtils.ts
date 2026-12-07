export type BookingModeFilter = "ALL" | "PACKAGE" | "CUSTOM";

export type EventStatusDecision = "CONFIRMED" | "CANCELLED" | "PLANNING" | "DRAFT";

export interface PlatformCapacitySettings {
  maxEventsPerDay: number;
  allowSameDateRequests?: boolean;
  warnAdminOnSameDate?: boolean;
}

export const DEFAULT_EVENT_COVER =
  "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=400&auto=format&fit=crop";

export function getEventDateKey(eventDate?: string | null): string | null {
  if (!eventDate) return null;
  return new Date(eventDate).toISOString().split("T")[0];
}

export function isPackageBooking(event: any): boolean {
  return event?.bookingMode === "PACKAGE" || Boolean(event?.eventPackageId);
}

export function getStatusBadgeClass(status?: string): string {
  if (status === "CONFIRMED") {
    return "bg-emerald-50 text-emerald-700 border border-emerald-200";
  }
  if (status === "CANCELLED") {
    return "bg-rose-50 text-rose-700 border border-rose-200";
  }
  return "bg-amber-50 text-amber-800 border border-amber-200";
}

/** Group active/non-cancelled events by YYYY-MM-DD to detect same-date conflicts. */
export function buildDateGroups(events: any[]): Record<string, any[]> {
  const map: Record<string, any[]> = {};
  for (const ev of events) {
    if (!ev.eventDate || ev.status === "CANCELLED" || ev.status === "ARCHIVED") {
      continue;
    }
    const dateStr = new Date(ev.eventDate).toISOString().split("T")[0];
    if (!map[dateStr]) map[dateStr] = [];
    map[dateStr].push(ev);
  }
  return map;
}

export function getConflictDates(
  dateGroups: Record<string, any[]>,
  maxEventsPerDay: number
): [string, any[]][] {
  return Object.entries(dateGroups).filter(
    ([, list]) => list.length > maxEventsPerDay || list.length > 1
  );
}

export function getBookingModeCounts(events: any[]): {
  total: number;
  pkg: number;
  custom: number;
} {
  let pkg = 0;
  let custom = 0;
  for (const e of events) {
    if (e.bookingMode === "PACKAGE" || e.eventPackageId) pkg += 1;
    else custom += 1;
  }
  return { total: events.length, pkg, custom };
}

export function filterAdminEvents(
  events: any[],
  params: {
    search: string;
    bookingModeFilter: BookingModeFilter;
    statusFilter: string;
    eventTypeFilter: string;
  }
): any[] {
  const q = params.search.trim().toLowerCase();
  return events.filter((e: any) => {
    const mode: "PACKAGE" | "CUSTOM" =
      e.bookingMode === "PACKAGE" || e.eventPackageId ? "PACKAGE" : "CUSTOM";
    const matchesMode =
      params.bookingModeFilter === "ALL" || mode === params.bookingModeFilter;
    const matchesStatus =
      params.statusFilter === "ALL" || e.status === params.statusFilter;
    const matchesType =
      params.eventTypeFilter === "ALL" || e.eventTypeId === params.eventTypeFilter;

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
}
