import { useMemo, useState } from "react";
import {
  useCreateStaffMutation,
  useDeleteStaffMutation,
  useGetAllStaffQuery,
  useUpdateStaffMutation,
} from "@/redux/features/operations/operationsApi";
import toast from "react-hot-toast";
import { INITIAL_STAFF_FORM, type StaffFormState } from "./accountingUtils";

export function useStaffDirectory(onStaffMutated: () => void) {
  const { data: staffRes, refetch: refetchStaff } = useGetAllStaffQuery(undefined);
  const [createStaff, { isLoading: savingStaff }] = useCreateStaffMutation();
  const [updateStaff, { isLoading: updatingStaff }] = useUpdateStaffMutation();
  const [deleteStaff] = useDeleteStaffMutation();

  const staffList = useMemo(() => staffRes?.data || [], [staffRes]);
  const [deptFilter, setDeptFilter] = useState("ALL");
  const [staffSheetOpen, setStaffSheetOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<any | null>(null);
  const [staffForm, setStaffForm] = useState<StaffFormState>(INITIAL_STAFF_FORM);
  const [deleteStaffTarget, setDeleteStaffTarget] = useState<any | null>(null);

  const filteredStaff = useMemo(
    () =>
      deptFilter === "ALL"
        ? staffList
        : staffList.filter((s: any) => s.department === deptFilter),
    [staffList, deptFilter]
  );

  const openAddStaffSheet = () => {
    setEditingStaff(null);
    setStaffForm(INITIAL_STAFF_FORM);
    setStaffSheetOpen(true);
  };

  const openEditStaffSheet = (member: any) => {
    setEditingStaff(member);
    setStaffForm({
      name: member.name || "",
      phone: member.phone || "",
      email: member.email || "",
      roleTitle: member.roleTitle || "",
      department: member.department || "Media",
      employmentType: member.employmentType || "FREELANCE",
      defaultDailyRate: String(Number(member.defaultDailyRate || 0)),
      payoutAccount: member.payoutAccount || "",
    });
    setStaffSheetOpen(true);
  };

  const handleSaveStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffForm.name.trim() || !staffForm.phone.trim() || !staffForm.roleTitle.trim()) {
      toast.error("Name, phone, and role title are required.");
      return;
    }
    try {
      const payload = { ...staffForm, defaultDailyRate: Number(staffForm.defaultDailyRate || 0) };
      if (editingStaff) {
        await updateStaff({ id: editingStaff.id, ...payload }).unwrap();
        toast.success("Crew member updated!");
      } else {
        await createStaff(payload).unwrap();
        toast.success("New crew member added to roster!");
      }
      setStaffSheetOpen(false);
      refetchStaff();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to save crew member.");
    }
  };

  const confirmDeleteStaff = async () => {
    if (!deleteStaffTarget) return;
    try {
      await deleteStaff(deleteStaffTarget.id).unwrap();
      toast.success("Crew member removed.");
      setDeleteStaffTarget(null);
      refetchStaff();
      onStaffMutated();
    } catch {
      toast.error("Failed to remove crew member.");
    }
  };

  return {
    staffList,
    refetchStaff,
    deptFilter,
    setDeptFilter,
    filteredStaff,
    staffSheetOpen,
    setStaffSheetOpen,
    editingStaff,
    staffForm,
    setStaffForm,
    openAddStaffSheet,
    openEditStaffSheet,
    handleSaveStaff,
    savingStaff,
    updatingStaff,
    deleteStaffTarget,
    setDeleteStaffTarget,
    confirmDeleteStaff,
  };
}
