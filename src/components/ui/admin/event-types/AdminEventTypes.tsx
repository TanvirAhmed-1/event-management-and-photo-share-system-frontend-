"use client";

import React, { useMemo, useState } from "react";
import {
  useGetAllEventTypesQuery,
  useToggleActiveEventTypeMutation,
  useCreateEventTypeMutation,
  useUpdateEventTypeMutation,
  useDeleteEventTypeMutation,
  EventType,
} from "@/redux/features/eventType/eventTypeApi";
import { useGetAllServicesQuery } from "@/redux/features/serviceCatalog/serviceCatalogApi";
import { useGetAllFoodItemsQuery } from "@/redux/features/food/foodApi";
import { useGetAllEventPackagesQuery } from "@/redux/features/eventPackage/eventPackageApi";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { setEventTypesFilter } from "@/redux/features/admin/adminSlice";
import { ShieldAlert } from "lucide-react";
import DeleteConfirmDialog from "@/components/shared/DeleteConfirmDialog";
import { paginateItems } from "@/components/shared/TablePagination";
import toast from "react-hot-toast";
import EventTypesList from "./EventTypesList";
import EventTypeFormSheet from "./EventTypeFormSheet";
import EventTypeMatrixSheet from "./EventTypeMatrixSheet";
import {
  EventTypeFormState,
  INITIAL_EVENT_TYPE_FORM,
  eventTypeToFormState,
  toIntOrNull,
} from "./eventTypePresets";

export default function AdminEventTypes() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const { search, page: currentPage } = useAppSelector(
    (state) => state.admin.eventTypesFilter
  );
  const setSearch = (val: string) =>
    dispatch(setEventTypesFilter({ search: val, page: 1 }));
  const setCurrentPage = (page: number) =>
    dispatch(setEventTypesFilter({ page }));
  const isAuthorized = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

  const {
    data: response,
    isLoading,
    refetch,
  } = useGetAllEventTypesQuery({ includeInactive: true });
  const { data: allServicesRes } = useGetAllServicesQuery({ includeInactive: false });
  const { data: allFoodRes } = useGetAllFoodItemsQuery({ includeInactive: false });
  const { data: allPackagesRes } = useGetAllEventPackagesQuery({ includeInactive: true });

  const [toggleActive] = useToggleActiveEventTypeMutation();
  const [createEventType, { isLoading: isCreating }] = useCreateEventTypeMutation();
  const [updateEventType, { isLoading: isUpdating }] = useUpdateEventTypeMutation();
  const [deleteEventType] = useDeleteEventTypeMutation();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<EventType | null>(null);
  const [form, setForm] = useState<EventTypeFormState>(INITIAL_EVENT_TYPE_FORM);

  const [assignTarget, setAssignTarget] = useState<EventType | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const eventTypes = useMemo(() => response?.data || [], [response]);
  const allServices = useMemo(() => allServicesRes?.data || [], [allServicesRes]);
  const allFoods = useMemo(() => allFoodRes?.data || [], [allFoodRes]);
  const allPackages = useMemo(() => allPackagesRes?.data || [], [allPackagesRes]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return eventTypes.filter(
      (et) =>
        !q ||
        et.name.toLowerCase().includes(q) ||
        et.slug.toLowerCase().includes(q) ||
        (et.description || "").toLowerCase().includes(q)
    );
  }, [eventTypes, search]);

  const { paginatedItems: paginatedEventTypes, safePage } = paginateItems(
    filtered,
    currentPage
  );

  if (!isAuthorized) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center">
        <ShieldAlert className="w-10 h-10 text-amber-500 mx-auto mb-3" />
        <h3 className="text-base font-bold text-[#172554]">
          Admin or Super Admin Access Only
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          Only ADMIN and SUPER_ADMIN accounts can manage Event Types.
        </p>
      </div>
    );
  }

  const openCreateModal = () => {
    setEditingItem(null);
    setForm(INITIAL_EVENT_TYPE_FORM);
    setModalOpen(true);
  };

  const openEditModal = (et: EventType) => {
    setEditingItem(et);
    setForm(eventTypeToFormState(et));
    setModalOpen(true);
  };

  const handleToggle = async (id: string) => {
    try {
      await toggleActive(id).unwrap();
      toast.success("Event type status updated!");
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to update status");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteEventType(deleteTarget.id).unwrap();
      toast.success("Event type deleted successfully!");
      setDeleteTarget(null);
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to delete event type");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.slug.trim()) {
      toast.error("Please fill in name and slug");
      return;
    }

    const payload: Record<string, any> = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      description: form.description.trim() || undefined,
      imageUrl: form.imageUrl.trim() || null,
      minGuests: toIntOrNull(form.minGuests) ?? 1,
      maxGuests: toIntOrNull(form.maxGuests),
      defaultGuests: toIntOrNull(form.defaultGuests),
      displayOrder: toIntOrNull(form.displayOrder) ?? 0,
      allowServiceSelection: form.allowServiceSelection,
      allowFoodSelection: form.allowFoodSelection,
    };

    try {
      if (editingItem) {
        await updateEventType({
          id: editingItem.id,
          ...payload,
          isActive: form.isActive,
        }).unwrap();
        toast.success("Event type updated successfully!");
      } else {
        await createEventType(payload).unwrap();
        toast.success("Event type created successfully!");
      }
      setModalOpen(false);
      setEditingItem(null);
      setForm(INITIAL_EVENT_TYPE_FORM);
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to save event type");
    }
  };

  return (
    <>
      <EventTypesList
        search={search}
        onSearchChange={setSearch}
        onOpenCreate={openCreateModal}
        isLoading={isLoading}
        filteredCount={filtered.length}
        paginatedEventTypes={paginatedEventTypes}
        allPackages={allPackages}
        safePage={safePage}
        onPageChange={setCurrentPage}
        onToggleActive={handleToggle}
        onOpenAssign={setAssignTarget}
        onOpenEdit={openEditModal}
        onOpenDelete={setDeleteTarget}
      />

      <EventTypeMatrixSheet
        assignTarget={assignTarget}
        onClose={() => setAssignTarget(null)}
        allServices={allServices}
        allFoods={allFoods}
        onSaved={refetch}
      />

      <EventTypeFormSheet
        open={modalOpen}
        onOpenChange={setModalOpen}
        editingItem={editingItem}
        form={form}
        setForm={setForm}
        onSubmit={handleSave}
        isSubmitting={isCreating || isUpdating}
      />

      <DeleteConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Event Type?"
        description={`Are you sure you want to delete "${deleteTarget?.name || ""}"? This action cannot be undone.`}
        isLoading={isDeleting}
        onConfirm={confirmDelete}
      />
    </>
  );
}
