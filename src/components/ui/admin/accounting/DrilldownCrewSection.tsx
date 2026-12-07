"use client";

import React, { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Briefcase, Lock, Trash2 } from "lucide-react";
import { toUtcDateKey } from "@/components/ui/admin/schedule/scheduleUtils";
import type { CrewFormState } from "./accountingUtils";

interface DrilldownCrewSectionProps {
  activeEvent?: any | null;
  allEvents?: any[];
  assignments: any[];
  staffList: any[];
  crewForm: CrewFormState;
  setCrewForm: React.Dispatch<React.SetStateAction<CrewFormState>>;
  onAssignCrewSubmit: (e: React.FormEvent) => void;
  onQuickMarkPaid: (assignment: any) => void;
  onDeleteAssignment: (assignmentId: string) => void;
  assigningCrew: boolean;
}

export default function DrilldownCrewSection({
  activeEvent,
  allEvents = [],
  assignments,
  staffList,
  crewForm,
  setCrewForm,
  onAssignCrewSubmit,
  onQuickMarkPaid,
  onDeleteAssignment,
  assigningCrew,
}: DrilldownCrewSectionProps) {
  const targetDateKey = toUtcDateKey(activeEvent?.eventDate);

  const busyOnSameDateMap = useMemo(() => {
    const map = new Map<string, string>();
    if (!activeEvent || !targetDateKey) return map;
    for (const ev of allEvents) {
      if (ev.id === activeEvent.id || ev.status === "CANCELLED") continue;
      if (toUtcDateKey(ev.eventDate) !== targetDateKey) continue;
      for (const a of ev.staffAssignments || []) {
        const sId = a.staffMemberId || a.staffMember?.id;
        if (sId && !map.has(sId)) map.set(sId, ev.title);
      }
    }
    return map;
  }, [activeEvent, allEvents, targetDateKey]);

  const selectedConflict = crewForm.staffMemberId
    ? busyOnSameDateMap.get(crewForm.staffMemberId)
    : undefined;
  return (
    <div className="space-y-3">
      <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#172554] flex items-center gap-1.5">
        <Briefcase className="w-4 h-4 text-[#7C3AED]" />
        <span>Assigned Workers, Positions &amp; Benefits</span>
      </h4>

      <div className="space-y-2">
        {assignments.map((a: any) => (
          <div
            key={a.id}
            className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs"
          >
            <div>
              <p className="font-extrabold text-[#172554]">
                {a.staffMember?.name}{" "}
                <span className="text-[#7C3AED] font-bold">({a.position})</span>
              </p>
              <p className="text-[11px] text-slate-500">
                Base: ৳{Number(a.baseWage).toLocaleString()} · Bonus: ৳
                {Number(a.bonusAmount).toLocaleString()} · Allowance: ৳
                {Number(a.allowanceAmount).toLocaleString()}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="text-right">
                <p className="font-black text-[#172554]">
                  ৳{Number(a.totalPayable).toLocaleString()}
                </p>
                <Badge
                  variant={
                    a.paymentStatus === "PAID"
                      ? "success"
                      : a.paymentStatus === "PARTIAL"
                      ? "warning"
                      : "destructive"
                  }
                >
                  {a.paymentStatus}
                </Badge>
              </div>
              {a.paymentStatus !== "PAID" && (
                <button
                  type="button"
                  onClick={() => onQuickMarkPaid(a)}
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-bold cursor-pointer"
                >
                  Pay
                </button>
              )}
              <button
                type="button"
                onClick={() => onDeleteAssignment(a.id)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <form
        onSubmit={onAssignCrewSubmit}
        className="p-3.5 rounded-2xl border border-purple-200 bg-purple-50/50 space-y-2.5 text-xs"
      >
        <p className="font-extrabold text-[#172554]">+ Assign Worker to Event</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <Select
            value={crewForm.staffMemberId}
            onValueChange={(val) => {
              const found = staffList.find((s: any) => s.id === val);
              setCrewForm((p) => ({
                ...p,
                staffMemberId: val,
                position: found?.roleTitle || p.position,
                baseWage: found ? String(Number(found.defaultDailyRate || 0)) : p.baseWage,
              }));
            }}
          >
            <SelectTrigger className="bg-white h-9 text-xs">
              <SelectValue placeholder="Choose Worker" />
            </SelectTrigger>
            <SelectContent>
              {staffList.map((s: any) => {
                const busyTitle = busyOnSameDateMap.get(s.id);
                return (
                  <SelectItem key={s.id} value={s.id} disabled={Boolean(busyTitle)}>
                    {s.name} ({s.department})
                    {busyTitle ? ` — Booked on ${busyTitle}` : ""}
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>

          <Input
            className="bg-white h-9 text-xs"
            value={crewForm.position}
            onChange={(e) => setCrewForm((p) => ({ ...p, position: e.target.value }))}
            placeholder="Position on this event"
          />
        </div>
        {selectedConflict && (
          <p className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600">
            <Lock className="w-3 h-3" />
            <span>
              Blocked: Already booked on &ldquo;{selectedConflict}&rdquo; for {targetDateKey}.
            </span>
          </p>
        )}
        <div className="grid grid-cols-3 gap-2">
          <Input
            type="number"
            className="bg-white h-9 text-xs"
            value={crewForm.baseWage}
            onChange={(e) => setCrewForm((p) => ({ ...p, baseWage: e.target.value }))}
            placeholder="Base Wage"
          />
          <Input
            type="number"
            className="bg-white h-9 text-xs"
            value={crewForm.bonusAmount}
            onChange={(e) => setCrewForm((p) => ({ ...p, bonusAmount: e.target.value }))}
            placeholder="Bonus"
          />
          <Input
            type="number"
            className="bg-white h-9 text-xs"
            value={crewForm.allowanceAmount}
            onChange={(e) => setCrewForm((p) => ({ ...p, allowanceAmount: e.target.value }))}
            placeholder="Allowance"
          />
        </div>
        <button
          type="submit"
          disabled={assigningCrew || Boolean(selectedConflict)}
          className="w-full py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-bold text-xs cursor-pointer disabled:opacity-50"
        >
          {assigningCrew ? "Assigning..." : "Add Worker & Recalculate Net Profit"}
        </button>
      </form>
    </div>
  );
}
