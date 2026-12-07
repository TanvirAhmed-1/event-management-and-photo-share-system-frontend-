"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Check,
  CheckCircle2,
  Lock,
  Plus,
  Search,
  Sparkles,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { toUtcDateKey } from "./scheduleUtils";
import { useCreateStaffMutation } from "@/redux/features/operations/operationsApi";
import toast from "react-hot-toast";

interface AssignWorkerSheetProps {
  assignSheetEvent: any | null;
  allEvents: any[];
  onClose: () => void;
  staffList: any[];
  onSaveCrewTags: (eventId: string, staffMemberIds: string[]) => Promise<void>;
  assigningWorker: boolean;
}

const DEPARTMENTS = [
  "Photography",
  "Videography",
  "Stage & Decor",
  "Lighting & Sound",
  "Catering",
  "Operations",
];

export default function AssignWorkerSheet({
  assignSheetEvent,
  allEvents,
  onClose,
  staffList,
  onSaveCrewTags,
  assigningWorker,
}: AssignWorkerSheetProps) {
  const [createStaff, { isLoading: creatingStaff }] = useCreateStaffMutation();

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [showAddWorker, setShowAddWorker] = useState(false);
  const [newWorker, setNewWorker] = useState({
    name: "",
    phone: "",
    roleTitle: "",
    department: "Photography",
    defaultDailyRate: "3000",
  });

  useEffect(() => {
    if (!assignSheetEvent) return;
    const currentIds = (assignSheetEvent.staffAssignments || []).map(
      (a: any) => a.staffMemberId || a.staffMember?.id
    );
    setSelectedIds(currentIds.filter(Boolean));
    setSearch("");
    setShowAddWorker(false);
  }, [assignSheetEvent]);

  const targetDateKey = toUtcDateKey(assignSheetEvent?.eventDate);

  // Map staffMemberId -> conflicting event title on the same calendar date
  const conflictingWorkerMap = useMemo(() => {
    const map = new Map<string, string>();
    if (!assignSheetEvent || !targetDateKey) return map;

    for (const ev of allEvents) {
      if (ev.id === assignSheetEvent.id || ev.status === "CANCELLED") continue;
      if (toUtcDateKey(ev.eventDate) !== targetDateKey) continue;
      for (const assign of ev.staffAssignments || []) {
        const sId = assign.staffMemberId || assign.staffMember?.id;
        if (sId && !map.has(sId)) {
          map.set(sId, ev.title);
        }
      }
    }
    return map;
  }, [assignSheetEvent, allEvents, targetDateKey]);

  const filteredStaff = useMemo(() => {
    const q = search.trim().toLowerCase();
    return staffList.filter((m: any) => {
      if (m.isActive === false) return false;
      if (!q) return true;
      return (
        m.name?.toLowerCase().includes(q) ||
        m.roleTitle?.toLowerCase().includes(q) ||
        m.department?.toLowerCase().includes(q) ||
        m.phone?.toLowerCase().includes(q)
      );
    });
  }, [staffList, search]);

  const toggleWorker = (staffId: string) => {
    if (conflictingWorkerMap.has(staffId)) return;
    setSelectedIds((prev) =>
      prev.includes(staffId)
        ? prev.filter((id) => id !== staffId)
        : [...prev, staffId]
    );
  };

  const handleQuickAddWorker = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWorker.name.trim() || !newWorker.phone.trim() || !newWorker.roleTitle.trim()) {
      toast.error("Name, phone, and role/position are required.");
      return;
    }
    try {
      const res = await createStaff({
        name: newWorker.name.trim(),
        phone: newWorker.phone.trim(),
        roleTitle: newWorker.roleTitle.trim(),
        department: newWorker.department,
        defaultDailyRate: Number(newWorker.defaultDailyRate || 0),
      }).unwrap();
      toast.success(`${newWorker.name.trim()} added to crew roster!`);
      const createdId = res?.data?.id;
      if (createdId) {
        setSelectedIds((prev) => [...prev, createdId]);
      }
      setNewWorker({
        name: "",
        phone: "",
        roleTitle: "",
        department: "Photography",
        defaultDailyRate: "3000",
      });
      setShowAddWorker(false);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to add worker.");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignSheetEvent) return;
    await onSaveCrewTags(assignSheetEvent.id, selectedIds);
  };

  return (
    <Sheet
      open={Boolean(assignSheetEvent)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent side="right" className="p-0 sm:max-w-lg flex flex-col">
        <SheetHeader className="bg-gradient-to-r from-[#172554] to-[#4C1D95] text-white shrink-0">
          <SheetTitle className="text-white flex items-center gap-2 pr-8">
            <Sparkles className="w-4 h-4 text-[#F5B942]" />
            <span>Tag Workers to Event</span>
          </SheetTitle>
          <SheetDescription className="text-purple-200">
            {assignSheetEvent?.title}
            {targetDateKey ? ` · Date: ${targetDateKey}` : ""}
          </SheetDescription>
        </SheetHeader>

        <form
          id="tag-event-crew-form"
          onSubmit={handleSave}
          className="flex-1 min-h-0 overflow-y-auto p-5 space-y-4"
        >
          {/* Top Bar: Search + Quick Add Worker */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search worker by name, role, phone..."
                className="pl-8 h-9 text-xs bg-slate-50"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowAddWorker((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 h-9 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200 text-[#7C3AED] text-xs font-bold shrink-0 transition cursor-pointer"
            >
              {showAddWorker ? (
                <>
                  <X className="w-3.5 h-3.5" />
                  <span>Close</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Add Worker</span>
                </>
              )}
            </button>
          </div>

          {/* Inline Quick Add Worker Panel */}
          {showAddWorker && (
            <div className="p-3.5 rounded-2xl bg-purple-50/60 border border-purple-200 space-y-2.5">
              <p className="text-xs font-extrabold text-[#172554]">
                Add New Worker to Roster
              </p>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  placeholder="Worker Name *"
                  value={newWorker.name}
                  onChange={(e) =>
                    setNewWorker((p) => ({ ...p, name: e.target.value }))
                  }
                  className="h-8 text-xs bg-white"
                />
                <Input
                  placeholder="Phone *"
                  value={newWorker.phone}
                  onChange={(e) =>
                    setNewWorker((p) => ({ ...p, phone: e.target.value }))
                  }
                  className="h-8 text-xs bg-white"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Input
                  placeholder="Role / Position *"
                  value={newWorker.roleTitle}
                  onChange={(e) =>
                    setNewWorker((p) => ({ ...p, roleTitle: e.target.value }))
                  }
                  className="h-8 text-xs bg-white"
                />
                <Select
                  value={newWorker.department}
                  onValueChange={(val) =>
                    setNewWorker((p) => ({ ...p, department: val }))
                  }
                >
                  <SelectTrigger className="h-8 text-xs bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DEPARTMENTS.map((d) => (
                      <SelectItem key={d} value={d}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  type="number"
                  min={0}
                  placeholder="Daily Rate ৳"
                  value={newWorker.defaultDailyRate}
                  onChange={(e) =>
                    setNewWorker((p) => ({
                      ...p,
                      defaultDailyRate: e.target.value,
                    }))
                  }
                  className="h-8 text-xs bg-white"
                />
              </div>
              <button
                type="button"
                onClick={handleQuickAddWorker}
                disabled={creatingStaff}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{creatingStaff ? "Adding..." : "Save & Tag Worker"}</span>
              </button>
            </div>
          )}

          {/* Selection Counter & Same-Date Rule Notice */}
          <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/80 text-[11px]">
            <span className="font-bold text-[#172554] inline-flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span>{selectedIds.length} Worker(s) Tagged</span>
            </span>
            <span className="text-slate-500">
              Same-date booked workers are locked
            </span>
          </div>

          {/* Worker Tag List */}
          {filteredStaff.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
              No workers found. Click &ldquo;Add Worker&rdquo; to create one.
            </div>
          ) : (
            <div className="space-y-2">
              {filteredStaff.map((member: any) => {
                const bookedElsewhereTitle = conflictingWorkerMap.get(member.id);
                const isLocked = Boolean(bookedElsewhereTitle);
                const isSelected = selectedIds.includes(member.id);

                return (
                  <button
                    key={member.id}
                    type="button"
                    disabled={isLocked}
                    onClick={() => toggleWorker(member.id)}
                    className={`w-full flex items-center justify-between gap-3 p-3 rounded-2xl border text-left transition ${
                      isLocked
                        ? "bg-rose-50/60 border-rose-200 opacity-75 cursor-not-allowed"
                        : isSelected
                          ? "bg-purple-50 border-[#7C3AED] ring-1 ring-[#7C3AED]/25 shadow-2xs cursor-pointer"
                          : "bg-white border-slate-200/90 hover:border-purple-300 hover:bg-slate-50/70 cursor-pointer"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-extrabold text-[#172554] truncate">
                          {member.name}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">
                          {member.department}
                        </span>
                      </div>
                      <p className="text-[11px] font-semibold text-[#7C3AED] mt-0.5 truncate">
                        {member.roleTitle} · ৳
                        {Number(member.defaultDailyRate || 0).toLocaleString()}
                      </p>
                      {isLocked && (
                        <p className="inline-flex items-center gap-1 mt-1 text-[10px] font-bold text-rose-600">
                          <Lock className="w-3 h-3 shrink-0" />
                          <span className="truncate">
                            Booked on {targetDateKey}: {bookedElsewhereTitle}
                          </span>
                        </p>
                      )}
                    </div>

                    <div className="shrink-0">
                      {isLocked ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 text-[10px] font-extrabold">
                          <Lock className="w-3 h-3" />
                          <span>Busy</span>
                        </span>
                      ) : isSelected ? (
                        <span className="w-7 h-7 rounded-xl bg-[#7C3AED] text-white flex items-center justify-center shadow-xs">
                          <Check className="w-4 h-4" />
                        </span>
                      ) : (
                        <span className="w-7 h-7 rounded-xl border border-slate-300 bg-white flex items-center justify-center text-slate-300" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </form>

        <SheetFooter className="shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200/60 transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="tag-event-crew-form"
            disabled={assigningWorker}
            className="py-2.5 px-5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] text-white text-xs font-extrabold shadow-md transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {assigningWorker
                ? "Saving Crew..."
                : `Save Crew Tags (${selectedIds.length})`}
            </span>
          </button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
