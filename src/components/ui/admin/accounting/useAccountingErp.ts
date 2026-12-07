import { useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { setAccountingState } from "@/redux/features/admin/adminSlice";
import {
  useAssignStaffToEventMutation,
  useCreateEventExpenseMutation,
  useDeleteEventExpenseMutation,
  useDeleteStaffAssignmentMutation,
  useGetAccountingReportQuery,
  useUpdateStaffAssignmentMutation,
} from "@/redux/features/operations/operationsApi";
import toast from "react-hot-toast";
import {
  EMPTY_SUMMARY,
  type CrewFormState,
  type ExpenseFormState,
  type SettleFormState,
} from "./accountingUtils";
import type { PayrollFilterStatus } from "./WorkerPayrollTab";
import { useStaffDirectory } from "./useStaffDirectory";

export function useAccountingErp() {
  const { data: reportRes, isLoading: reportLoading, refetch: refetchReport } =
    useGetAccountingReportQuery(undefined);

  const [assignStaff, { isLoading: assigningCrew }] = useAssignStaffToEventMutation();
  const [updateAssignment, { isLoading: settlingPay }] = useUpdateStaffAssignmentMutation();
  const [deleteAssignment] = useDeleteStaffAssignmentMutation();
  const [createExpense, { isLoading: savingExpense }] = useCreateEventExpenseMutation();
  const [deleteExpense] = useDeleteEventExpenseMutation();

  const staff = useStaffDirectory(refetchReport);
  const report = reportRes?.data;
  const summary = report?.summary || EMPTY_SUMMARY;
  const eventLedgers = useMemo(() => report?.events || [], [report]);
  const allAssignments = useMemo(() => report?.allAssignments || [], [report]);
  const allExpenses = useMemo(() => report?.allExpenses || [], [report]);

  const dispatch = useAppDispatch();
  const { eventSearch, payrollFilter, selectedEventId } = useAppSelector(
    (state) => state.admin.accountingState
  );
  const setEventSearch = (val: string) =>
    dispatch(setAccountingState({ eventSearch: val }));
  const setPayrollFilter = (val: PayrollFilterStatus) =>
    dispatch(setAccountingState({ payrollFilter: val }));
  const setSelectedEventId = (id: string | null) =>
    dispatch(setAccountingState({ selectedEventId: id }));

  const [printReportOpen, setPrintReportOpen] = useState(false);

  const activeEvent = useMemo(
    () => eventLedgers.find((ev: any) => ev.id === selectedEventId) || null,
    [eventLedgers, selectedEventId]
  );

  const [crewForm, setCrewForm] = useState<CrewFormState>({
    staffMemberId: "",
    position: "",
    baseWage: "",
    bonusAmount: "500",
    allowanceAmount: "500",
    paidAmount: "0",
    paymentMethod: "BKASH",
  });
  const [expenseForm, setExpenseForm] = useState<ExpenseFormState>({
    category: "CATERING_RAW",
    title: "",
    vendorName: "",
    amount: "",
  });
  const [settleTarget, setSettleTarget] = useState<any | null>(null);
  const [settleForm, setSettleForm] = useState<SettleFormState>({
    paidAmount: "",
    bonusAmount: "",
    allowanceAmount: "",
    paymentMethod: "BKASH",
  });

  const filteredEvents = useMemo(() => {
    const q = eventSearch.trim().toLowerCase();
    if (!q) return eventLedgers;
    return eventLedgers.filter(
      (ev: any) =>
        ev.title?.toLowerCase().includes(q) ||
        ev.eventNo?.toLowerCase().includes(q) ||
        ev.eventType?.name?.toLowerCase().includes(q) ||
        ev.venue?.toLowerCase().includes(q)
    );
  }, [eventLedgers, eventSearch]);

  const filteredAssignments = useMemo(
    () =>
      allAssignments.filter(
        (a: any) => payrollFilter === "ALL" || a.paymentStatus === payrollFilter
      ),
    [allAssignments, payrollFilter]
  );

  const openEventDrilldown = (ev: any) => {
    const first = staff.staffList[0];
    setSelectedEventId(ev.id);
    setCrewForm({
      staffMemberId: first?.id || "",
      position: first?.roleTitle || "",
      baseWage: first ? String(Number(first.defaultDailyRate || 0)) : "4500",
      bonusAmount: "500",
      allowanceAmount: "500",
      paidAmount: "0",
      paymentMethod: "BKASH",
    });
    setExpenseForm({ category: "CATERING_RAW", title: "", vendorName: "", amount: "" });
  };

  const handleAssignCrewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEvent || !crewForm.staffMemberId || !crewForm.position.trim()) {
      toast.error("Choose a worker and position.");
      return;
    }
    try {
      await assignStaff({
        eventId: activeEvent.id,
        staffMemberId: crewForm.staffMemberId,
        position: crewForm.position.trim(),
        baseWage: Number(crewForm.baseWage || 0),
        bonusAmount: Number(crewForm.bonusAmount || 0),
        allowanceAmount: Number(crewForm.allowanceAmount || 0),
        paidAmount: Number(crewForm.paidAmount || 0),
        paymentMethod: crewForm.paymentMethod,
      }).unwrap();
      toast.success("Crew member & benefits added to event P&L!");
      refetchReport();
      staff.refetchStaff();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to assign worker.");
    }
  };

  const handleAddExpenseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEvent || !expenseForm.title.trim() || !expenseForm.amount) {
      toast.error("Expense title and amount are required.");
      return;
    }
    try {
      await createExpense({
        eventId: activeEvent.id,
        category: expenseForm.category,
        title: expenseForm.title.trim(),
        vendorName: expenseForm.vendorName.trim() || undefined,
        amount: Number(expenseForm.amount),
      }).unwrap();
      toast.success("Operational expense added to event ledger!");
      setExpenseForm({ category: "CATERING_RAW", title: "", vendorName: "", amount: "" });
      refetchReport();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to record expense.");
    }
  };

  const handleQuickMarkPaid = async (assignment: any) => {
    try {
      await updateAssignment({
        id: assignment.id,
        markFullPaid: true,
        paymentMethod: assignment.paymentMethod || "BKASH",
      }).unwrap();
      toast.success(
        `Paid ৳${Number(assignment.totalPayable).toLocaleString()} to ${assignment.staffMember?.name}!`
      );
      refetchReport();
      staff.refetchStaff();
    } catch {
      toast.error("Could not update payment status.");
    }
  };

  const openSettleDialog = (assignment: any) => {
    setSettleTarget(assignment);
    setSettleForm({
      paidAmount: String(Number(assignment.totalPayable || 0)),
      bonusAmount: String(Number(assignment.bonusAmount || 0)),
      allowanceAmount: String(Number(assignment.allowanceAmount || 0)),
      paymentMethod: assignment.paymentMethod || "BKASH",
    });
  };

  const handleSettleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settleTarget) return;
    try {
      await updateAssignment({
        id: settleTarget.id,
        bonusAmount: Number(settleForm.bonusAmount || 0),
        allowanceAmount: Number(settleForm.allowanceAmount || 0),
        paidAmount: Number(settleForm.paidAmount || 0),
        paymentMethod: settleForm.paymentMethod,
      }).unwrap();
      toast.success(`Payroll settled for ${settleTarget.staffMember?.name}!`);
      setSettleTarget(null);
      refetchReport();
      staff.refetchStaff();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to settle payroll.");
    }
  };

  return {
    reportLoading,
    summary,
    eventLedgers,
    allAssignments,
    allExpenses,
    filteredEvents,
    filteredAssignments,
    eventSearch,
    setEventSearch,
    payrollFilter,
    setPayrollFilter,
    activeEvent,
    setSelectedEventId,
    openEventDrilldown,
    crewForm,
    setCrewForm,
    handleAssignCrewSubmit,
    assigningCrew,
    expenseForm,
    setExpenseForm,
    handleAddExpenseSubmit,
    savingExpense,
    handleQuickMarkPaid,
    settleTarget,
    setSettleTarget,
    settleForm,
    setSettleForm,
    openSettleDialog,
    handleSettleSubmit,
    settlingPay,
    printReportOpen,
    setPrintReportOpen,
    handleDeleteAssignment: async (id: string) => {
      await deleteAssignment(id);
      refetchReport();
    },
    handleDeleteExpense: async (id: string) => {
      await deleteExpense(id);
      refetchReport();
    },
    ...staff,
  };
}
