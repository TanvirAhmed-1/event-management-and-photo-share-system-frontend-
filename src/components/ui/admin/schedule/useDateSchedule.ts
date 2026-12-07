import { useMemo, useState } from "react";
import {
  useGetScheduleOverviewQuery,
  useGetAllStaffQuery,
  useUpsertDateBlockMutation,
  useDeleteDateBlockMutation,
  useAssignStaffToEventMutation,
  useDeleteStaffAssignmentMutation,
} from "@/redux/features/operations/operationsApi";
import toast from "react-hot-toast";
import {
  INITIAL_ASSIGN_FORM,
  INITIAL_BLOCK_FORM,
  toDateKey,
  toUtcDateKey,
  type AssignFormState,
  type BlockFormState,
} from "./scheduleUtils";

export function useDateSchedule() {
  const { data: scheduleRes, isLoading, refetch } = useGetScheduleOverviewQuery(undefined);
  const { data: staffRes } = useGetAllStaffQuery(undefined);
  const [upsertDateBlock, { isLoading: savingBlock }] = useUpsertDateBlockMutation();
  const [deleteDateBlock] = useDeleteDateBlockMutation();
  const [assignStaffToEvent, { isLoading: assigningWorker }] =
    useAssignStaffToEventMutation();
  const [deleteAssignment] = useDeleteStaffAssignmentMutation();

  const overview = scheduleRes?.data;
  const settings = overview?.settings;
  const dateBlocks = useMemo(() => overview?.dateBlocks || [], [overview]);
  const events = useMemo(() => overview?.events || [], [overview]);
  const workerConflicts = useMemo(() => overview?.workerConflicts || [], [overview]);
  const staffList = useMemo(() => staffRes?.data || [], [staffRes]);

  const [selectedDate, setSelectedDate] = useState<Date>(new Date("2026-12-18"));
  const [searchQuery, setSearchQuery] = useState("");
  const [blockDialogOpen, setBlockDialogOpen] = useState(false);
  const [blockForm, setBlockForm] = useState<BlockFormState>(INITIAL_BLOCK_FORM);
  const [assignSheetEvent, setAssignSheetEvent] = useState<any | null>(null);
  const [assignForm, setAssignForm] = useState<AssignFormState>(INITIAL_ASSIGN_FORM);

  const selectedDateKey = toDateKey(selectedDate);
  const maxPerDayDefault = Number(settings?.maxEventsPerDay || 1);

  const { eventsByDateKey, blocksByDateKey, bookedDates, blockedDates, fullDates } =
    useMemo(() => {
      const evMap = new Map<string, any[]>();
      const blkMap = new Map<string, any>();

      for (const blk of dateBlocks) {
        const key = toUtcDateKey(blk.date);
        if (key) blkMap.set(key, blk);
      }
      for (const ev of events) {
        const key = toUtcDateKey(ev.eventDate);
        if (!key) continue;
        const arr = evMap.get(key) || [];
        arr.push(ev);
        evMap.set(key, arr);
      }

      const booked: Date[] = [];
      const blocked: Date[] = [];
      const full: Date[] = [];

      for (const [k, list] of evMap.entries()) {
        const d = new Date(`${k}T00:00:00`);
        booked.push(d);
        const cap = blkMap.get(k)?.maxEventsOverride ?? maxPerDayDefault;
        if (list.length >= cap) full.push(d);
      }
      for (const [k, blk] of blkMap.entries()) {
        if (blk.status === "BLOCKED" || blk.status === "HOLIDAY" || blk.status === "VIP_RESERVED") {
          blocked.push(new Date(`${k}T00:00:00`));
        }
      }

      return {
        eventsByDateKey: evMap,
        blocksByDateKey: blkMap,
        bookedDates: booked,
        blockedDates: blocked,
        fullDates: full,
      };
    }, [events, dateBlocks, maxPerDayDefault]);

  const selectedDateEvents = eventsByDateKey.get(selectedDateKey) || [];
  const selectedDateBlock = blocksByDateKey.get(selectedDateKey) || null;
  const effectiveCapacity =
    selectedDateBlock?.maxEventsOverride !== null &&
    selectedDateBlock?.maxEventsOverride !== undefined
      ? Number(selectedDateBlock.maxEventsOverride)
      : selectedDateBlock?.status === "BLOCKED" || selectedDateBlock?.status === "HOLIDAY"
      ? 0
      : maxPerDayDefault;

  const totalShifts = useMemo(
    () => events.reduce((sum: number, ev: any) => sum + (ev.staffAssignments?.length || 0), 0),
    [events]
  );

  const filteredUpcomingEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((ev: any) => {
      if (!q) return true;
      return (
        ev.title?.toLowerCase().includes(q) ||
        ev.venue?.toLowerCase().includes(q) ||
        ev.eventType?.name?.toLowerCase().includes(q) ||
        ev.staffAssignments?.some(
          (a: any) =>
            a.staffMember?.name?.toLowerCase().includes(q) ||
            a.position?.toLowerCase().includes(q)
        )
      );
    });
  }, [events, searchQuery]);

  const openDateStatusDialog = () => {
    setBlockForm({
      status: selectedDateBlock?.status || "BLOCKED",
      maxEventsOverride:
        selectedDateBlock?.maxEventsOverride !== null &&
        selectedDateBlock?.maxEventsOverride !== undefined
          ? String(selectedDateBlock.maxEventsOverride)
          : "",
      reason: selectedDateBlock?.reason || "",
    });
    setBlockDialogOpen(true);
  };

  const handleSaveDateBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await upsertDateBlock({
        date: selectedDateKey,
        status: blockForm.status,
        maxEventsOverride: blockForm.maxEventsOverride
          ? Number(blockForm.maxEventsOverride)
          : null,
        reason: blockForm.reason,
      }).unwrap();
      toast.success(`Date ${selectedDateKey} updated!`);
      setBlockDialogOpen(false);
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to update date status.");
    }
  };

  const handleClearDateBlock = async (blockId: string) => {
    try {
      await deleteDateBlock(blockId).unwrap();
      toast.success("Date restored to default open availability.");
      refetch();
    } catch {
      toast.error("Failed to remove date override.");
    }
  };

  const openAssignSheet = (event: any) => {
    const firstStaff = staffList[0];
    setAssignSheetEvent(event);
    setAssignForm({
      ...INITIAL_ASSIGN_FORM,
      staffMemberId: firstStaff?.id || "",
      position: firstStaff?.roleTitle || "",
      baseWage: firstStaff ? String(Number(firstStaff.defaultDailyRate || 0)) : "4000",
      bonusAmount: "500",
    });
  };

  const handleSelectStaffInForm = (staffId: string) => {
    const member = staffList.find((s: any) => s.id === staffId);
    setAssignForm((prev) => ({
      ...prev,
      staffMemberId: staffId,
      position: member?.roleTitle || prev.position,
      baseWage: member ? String(Number(member.defaultDailyRate || 0)) : prev.baseWage,
    }));
  };

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignSheetEvent || !assignForm.staffMemberId || !assignForm.position.trim()) {
      toast.error("Please choose a worker and their position.");
      return;
    }
    try {
      const res = await assignStaffToEvent({
        eventId: assignSheetEvent.id,
        staffMemberId: assignForm.staffMemberId,
        position: assignForm.position.trim(),
        shiftStart: assignForm.shiftStart,
        shiftEnd: assignForm.shiftEnd,
        baseWage: Number(assignForm.baseWage || 0),
        bonusAmount: Number(assignForm.bonusAmount || 0),
        allowanceAmount: Number(assignForm.allowanceAmount || 0),
        paidAmount: Number(assignForm.paidAmount || 0),
        paymentMethod: assignForm.paymentMethod,
        notes: assignForm.notes,
      }).unwrap();
      if (res?.data?.dateConflictWarning) {
        toast.success(res.data.dateConflictWarning, { duration: 5000 });
      } else {
        toast.success("Worker assigned to event with position & pay!");
      }
      setAssignSheetEvent(null);
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to assign worker.");
    }
  };

  const handleRemoveAssignment = async (assignmentId: string) => {
    try {
      await deleteAssignment(assignmentId).unwrap();
      toast.success("Worker removed from event.");
      refetch();
    } catch {
      toast.error("Could not remove assignment.");
    }
  };

  return {
    isLoading,
    dateBlocks,
    events,
    workerConflicts,
    staffList,
    selectedDate,
    setSelectedDate,
    selectedDateKey,
    maxPerDayDefault,
    bookedDates,
    blockedDates,
    fullDates,
    selectedDateEvents,
    selectedDateBlock,
    effectiveCapacity,
    totalShifts,
    searchQuery,
    setSearchQuery,
    filteredUpcomingEvents,
    blockDialogOpen,
    setBlockDialogOpen,
    blockForm,
    setBlockForm,
    openDateStatusDialog,
    handleSaveDateBlock,
    savingBlock,
    handleClearDateBlock,
    assignSheetEvent,
    setAssignSheetEvent,
    assignForm,
    setAssignForm,
    openAssignSheet,
    handleSelectStaffInForm,
    handleAssignSubmit,
    assigningWorker,
    handleRemoveAssignment,
  };
}
