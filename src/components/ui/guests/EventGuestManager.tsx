"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";
import {
  Users,
  UserPlus,
  Upload,
  Download,
  Copy,
  MessageCircle,
  Search,
  RefreshCw,
  QrCode,
  Pencil,
  Trash2,
  CheckCircle2,
  Crown,
  Utensils,
} from "lucide-react";
import {
  useGetEventGuestsQuery,
  useUpdateEventGuestMutation,
  useDeleteEventGuestMutation,
  useCheckInGuestMutation,
  useSyncGuestCountMutation,
  type EventGuest,
  type GuestRsvpStatus,
} from "@/redux/features/guest/guestApi";
import { exportRowsToCsv } from "@/lib/csvExport";
import DeleteConfirmDialog from "@/components/shared/DeleteConfirmDialog";
import GuestFormDialog from "./GuestFormDialog";
import GuestCsvImportDialog from "./GuestCsvImportDialog";
import GuestPassModal from "./GuestPassModal";
import {
  GUEST_GROUP_OPTIONS,
  buildGuestInviteUrl,
  buildWhatsAppInviteUrl,
  formatGuestGroup,
  getRsvpBadgeClass,
} from "./guestUtils";

interface EventGuestManagerProps {
  eventId: string;
  onEventUpdated?: () => void;
}

export default function EventGuestManager({
  eventId,
  onEventUpdated,
}: EventGuestManagerProps) {
  const [search, setSearch] = useState("");
  const [rsvpFilter, setRsvpFilter] = useState("ALL");
  const [groupFilter, setGroupFilter] = useState("ALL");
  const [formOpen, setFormOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState<EventGuest | null>(null);
  const [passGuest, setPassGuest] = useState<EventGuest | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EventGuest | null>(null);

  const { data: res, isLoading } = useGetEventGuestsQuery({
    eventId,
    search,
    rsvpStatus: rsvpFilter,
    group: groupFilter,
  });
  const [updateGuest] = useUpdateEventGuestMutation();
  const [deleteGuest, { isLoading: isDeleting }] = useDeleteEventGuestMutation();
  const [checkInGuest] = useCheckInGuestMutation();
  const [syncGuestCount, { isLoading: isSyncing }] = useSyncGuestCountMutation();

  const eventMeta = res?.data?.event || null;
  const summary = res?.data?.summary;
  const guests = res?.data?.guests || [];

  const handleCopyPublicRsvp = async () => {
    if (!eventMeta) return;
    await navigator.clipboard.writeText(buildGuestInviteUrl(eventMeta.eventNo || eventMeta.id));
    toast.success("Public RSVP link copied!");
  };

  const handleCopyPersonalLink = async (guest: EventGuest) => {
    if (!eventMeta) return;
    await navigator.clipboard.writeText(
      buildGuestInviteUrl(eventMeta.eventNo || eventMeta.id, guest.inviteToken)
    );
    toast.success(`Personal RSVP link copied for ${guest.name}!`);
  };

  const handleQuickStatus = async (guest: EventGuest, rsvpStatus: GuestRsvpStatus) => {
    try {
      await updateGuest({ guestId: guest.id, eventId, body: { rsvpStatus } }).unwrap();
      toast.success(`${guest.name} marked ${rsvpStatus}`);
    } catch {
      toast.error("Failed to update status.");
    }
  };

  const handleQuickCheckIn = async (guest: EventGuest) => {
    try {
      const undo = Boolean(guest.checkedInAt);
      const r = await checkInGuest({ eventId, guestId: guest.id, undo }).unwrap();
      toast.success(r.message);
    } catch {
      toast.error("Check-in failed.");
    }
  };

  const handleSyncHeadcount = async () => {
    try {
      const r = await syncGuestCount({ eventId, mode: "CONFIRMED" }).unwrap();
      toast.success(r.message);
      onEventUpdated?.();
    } catch (err: unknown) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message || "Sync failed."
      );
    }
  };

  const handleExportCsv = () => {
    exportRowsToCsv(
      `eventora-guests-${eventMeta?.eventNo || eventId.slice(0, 8)}.csv`,
      ["Name", "Phone", "Email", "Group", "VIP", "PartySize", "RSVP", "Meal", "Table", "PassCode", "CheckedIn"],
      guests.map((g) => [
        g.name,
        g.phone || "",
        g.email || "",
        formatGuestGroup(g.group),
        g.isVip ? "YES" : "NO",
        g.partySize,
        g.rsvpStatus,
        g.mealPreference || "Standard",
        g.tableNumber || "",
        g.passCode,
        g.checkedInAt ? `YES (${g.checkedInCount})` : "NO",
      ])
    );
  };

  const mealEntries = Object.entries(summary?.mealBreakdown || {});

  return (
    <div className="space-y-5">
      {/* KPI Headcount Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          { label: "Total Invited", value: summary?.totalInvitedHeadcount ?? 0, sub: `${summary?.totalRecords ?? 0} invitations`, tone: "text-[#172554]" },
          { label: "Confirmed (Going)", value: summary?.confirmedHeadcount ?? 0, sub: `${summary?.confirmedRecords ?? 0} parties`, tone: "text-emerald-700" },
          { label: "Pending / Maybe", value: (summary?.pendingHeadcount ?? 0) + (summary?.maybeHeadcount ?? 0), sub: `${summary?.pendingRecords ?? 0} awaiting`, tone: "text-amber-700" },
          { label: "Declined", value: summary?.declinedHeadcount ?? 0, sub: `${summary?.declinedRecords ?? 0} parties`, tone: "text-rose-700" },
          { label: "Checked In", value: summary?.checkedInHeadcount ?? 0, sub: `${summary?.vipHeadcount ?? 0} VIP seats`, tone: "text-[#7C3AED]" },
        ].map((card) => (
          <div key={card.label} className="p-4 rounded-2xl bg-white border border-slate-200/85 shadow-xs">
            <p className="text-[11px] font-bold text-slate-500">{card.label}</p>
            <p className={`text-2xl font-extrabold tabular-nums mt-0.5 ${card.tone}`}>{card.value}</p>
            <p className="text-[10px] font-semibold text-slate-400">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Catering & Budget Sync Strip */}
      {summary && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-[#172554] to-[#312E81] text-white flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <Users className="w-4 h-4 text-[#F5B942]" />
              <span>Booked Catering: {summary.bookedGuestCount}</span>
              <span className="text-purple-300">•</span>
              <span className="text-emerald-300">Confirmed RSVPs: {summary.confirmedHeadcount}</span>
              {summary.headcountDelta !== 0 && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${summary.headcountDelta > 0 ? "bg-amber-400/20 text-amber-200" : "bg-white/15 text-purple-100"}`}>
                  {summary.headcountDelta > 0 ? `+${summary.headcountDelta} over booked` : `${summary.headcountDelta} below booked`}
                </span>
              )}
            </div>
            {mealEntries.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <Utensils className="w-3.5 h-3.5 text-[#F5B942]" />
                {mealEntries.map(([meal, count]) => (
                  <span key={meal} className="px-2 py-0.5 rounded-full bg-white/10 text-purple-100 font-semibold">
                    {meal}: {count}
                  </span>
                ))}
              </div>
            )}
          </div>
          <button
            type="button"
            disabled={isSyncing || summary.confirmedHeadcount === 0}
            onClick={handleSyncHeadcount}
            className="min-h-[40px] px-4 rounded-xl bg-[#F5B942] hover:bg-[#eab308] text-[#172554] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-50 shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`} />
            <span>Sync Confirmed to Budget ({summary.confirmedHeadcount})</span>
          </button>
        </div>
      )}

      {/* Actions + Filters */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/85 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => { setEditingGuest(null); setFormOpen(true); }} className="min-h-[40px] px-4 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer">
              <UserPlus className="w-3.5 h-3.5" /> Add Guest
            </button>
            <button type="button" onClick={() => setImportOpen(true)} className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-purple-50 text-[#172554] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-[#7C3AED]" /> Import CSV
            </button>
            <button type="button" onClick={handleExportCsv} disabled={guests.length === 0} className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[#172554] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50">
              <Download className="w-3.5 h-3.5 text-[#7C3AED]" /> Export CSV
            </button>
          </div>
          {eventMeta && (
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={handleCopyPublicRsvp} className="min-h-[40px] px-3.5 rounded-xl border border-purple-200 bg-purple-50 hover:bg-purple-100 text-[#7C3AED] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                <Copy className="w-3.5 h-3.5" /> Copy RSVP Link
              </button>
              <a href={buildWhatsAppInviteUrl(eventMeta)} target="_blank" rel="noreferrer" className="min-h-[40px] px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5">
                <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Invite
              </a>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search guest name, phone, pass code, table..." className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] focus:outline-none text-xs" />
          </div>
          <select value={rsvpFilter} onChange={(e) => setRsvpFilter(e.target.value)} className="md:col-span-3 h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold">
            <option value="ALL">All RSVP Status</option>
            <option value="INVITED">Pending / Invited</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="MAYBE">Maybe</option>
            <option value="DECLINED">Declined</option>
          </select>
          <select value={groupFilter} onChange={(e) => setGroupFilter(e.target.value)} className="md:col-span-3 h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold">
            <option value="ALL">All Groups</option>
            {GUEST_GROUP_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        {/* Table */}
        {isLoading ? (
          <div className="py-10 text-center text-xs text-slate-400">Loading guest list...</div>
        ) : guests.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-slate-200 rounded-2xl space-y-2">
            <Users className="w-9 h-9 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-[#172554]">No guests added yet</p>
            <p className="text-xs text-slate-500">Add guests manually, import a CSV, or share the public RSVP link.</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200/80">
            <table className="w-full text-left text-xs min-w-[780px]">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3 font-bold">Guest</th>
                  <th className="py-2.5 px-3 font-bold">Group</th>
                  <th className="py-2.5 px-3 font-bold text-center">Party</th>
                  <th className="py-2.5 px-3 font-bold">RSVP Status</th>
                  <th className="py-2.5 px-3 font-bold">Table / Meal</th>
                  <th className="py-2.5 px-3 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {guests.map((g) => (
                  <tr key={g.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1.5 font-bold text-[#172554]">
                        {g.isVip && <Crown className="w-3.5 h-3.5 text-[#F5B942] shrink-0" />}
                        <span>{g.name}</span>
                        {g.checkedInAt && <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[9px] font-extrabold">IN</span>}
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        {g.phone || g.email || "No contact"} · {g.passCode}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-slate-600 font-semibold">{formatGuestGroup(g.group)}</td>
                    <td className="py-3 px-3 text-center font-extrabold text-[#172554] tabular-nums">{g.partySize}</td>
                    <td className="py-3 px-3">
                      <select
                        value={g.rsvpStatus}
                        onChange={(e) => handleQuickStatus(g, e.target.value as GuestRsvpStatus)}
                        className={`px-2 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${getRsvpBadgeClass(g.rsvpStatus)}`}
                      >
                        <option value="INVITED">Pending</option>
                        <option value="CONFIRMED">Confirmed</option>
                        <option value="MAYBE">Maybe</option>
                        <option value="DECLINED">Declined</option>
                      </select>
                    </td>
                    <td className="py-3 px-3 text-[11px] text-slate-600">
                      <div>{g.tableNumber || "Unassigned"}</div>
                      <div className="text-slate-400">{g.mealPreference || "Standard"}</div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center justify-end gap-1">
                        {eventMeta && (
                          <a href={buildWhatsAppInviteUrl(eventMeta, g)} target="_blank" rel="noreferrer" title="Send WhatsApp invite" className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50"><MessageCircle className="w-3.5 h-3.5" /></a>
                        )}
                        <button type="button" onClick={() => handleCopyPersonalLink(g)} title="Copy personal invite link" className="p-1.5 rounded-lg text-slate-500 hover:bg-purple-50 hover:text-[#7C3AED] cursor-pointer"><Copy className="w-3.5 h-3.5" /></button>
                        <button type="button" onClick={() => setPassGuest(g)} title="View QR Entry Pass" className="p-1.5 rounded-lg text-[#7C3AED] hover:bg-purple-50 cursor-pointer"><QrCode className="w-3.5 h-3.5" /></button>
                        <button type="button" onClick={() => handleQuickCheckIn(g)} title={g.checkedInAt ? "Undo check-in" : "Quick check-in"} className={`p-1.5 rounded-lg cursor-pointer ${g.checkedInAt ? "text-emerald-700 bg-emerald-50" : "text-slate-500 hover:bg-emerald-50 hover:text-emerald-700"}`}><CheckCircle2 className="w-3.5 h-3.5" /></button>
                        <button type="button" onClick={() => { setEditingGuest(g); setFormOpen(true); }} title="Edit guest" className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"><Pencil className="w-3.5 h-3.5" /></button>
                        <button type="button" onClick={() => setDeleteTarget(g)} title="Remove guest" className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <GuestFormDialog open={formOpen} onOpenChange={setFormOpen} eventId={eventId} editingGuest={editingGuest} />
      <GuestCsvImportDialog open={importOpen} onOpenChange={setImportOpen} eventId={eventId} />
      <GuestPassModal open={Boolean(passGuest)} onOpenChange={(o) => !o && setPassGuest(null)} event={eventMeta} guest={passGuest} />
      <DeleteConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Remove Guest?"
        description={`Remove "${deleteTarget?.name || ""}" from this event guest list?`}
        isLoading={isDeleting}
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            await deleteGuest({ guestId: deleteTarget.id, eventId }).unwrap();
            toast.success("Guest removed.");
            setDeleteTarget(null);
          } catch {
            toast.error("Failed to remove guest.");
          }
        }}
      />
    </div>
  );
}
