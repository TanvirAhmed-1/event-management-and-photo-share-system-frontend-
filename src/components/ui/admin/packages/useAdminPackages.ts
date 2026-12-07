"use client";

import { useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { setPackagesState } from "@/redux/features/admin/adminSlice";
import toast from "react-hot-toast";
import {
  useGetAllEventPackagesQuery,
  useCreateEventPackageMutation,
  useUpdateEventPackageMutation,
  useToggleActiveEventPackageMutation,
  useDeleteEventPackageMutation,
  EventPackageItem,
} from "@/redux/features/eventPackage/eventPackageApi";
import { useGetAllEventTypesQuery } from "@/redux/features/eventType/eventTypeApi";
import { useGetAllServicesQuery } from "@/redux/features/serviceCatalog/serviceCatalogApi";
import { useGetAllFoodItemsQuery } from "@/redux/features/food/foodApi";
import {
  useGetAllPackagesQuery,
  useUpdatePackageMutation,
  useDeletePackageMutation,
} from "@/redux/features/package/packageApi";
import { paginateItems } from "@/components/shared/TablePagination";
import {
  EventPackageFormState,
  INITIAL_PKG_FORM,
  PackageTab,
  buildEventPackagePayload,
  eventPackageToFormState,
} from "./packageUtils";

export function useAdminPackages() {
  const dispatch = useAppDispatch();
  const {
    activeTab,
    search,
    eventTypeFilter,
    page: currentPage,
  } = useAppSelector((state) => state.admin.packagesState);

  const setActiveTab = (tab: PackageTab) =>
    dispatch(setPackagesState({ activeTab: tab }));
  const setSearch = (val: string) =>
    dispatch(setPackagesState({ search: val, page: 1 }));
  const setEventTypeFilter = (val: string) =>
    dispatch(setPackagesState({ eventTypeFilter: val, page: 1 }));
  const setCurrentPage = (page: number) =>
    dispatch(setPackagesState({ page }));

  const {
    data: eventPkgsRes,
    isLoading: eventPkgsLoading,
    refetch: refetchEventPkgs,
  } = useGetAllEventPackagesQuery({ includeInactive: true });
  const { data: eventTypesRes } = useGetAllEventTypesQuery({
    includeInactive: true,
  });
  const { data: servicesRes } = useGetAllServicesQuery({
    includeInactive: false,
  });
  const { data: foodRes } = useGetAllFoodItemsQuery({ includeInactive: false });

  const [createEventPkg, { isLoading: isCreatingEventPkg }] =
    useCreateEventPackageMutation();
  const [updateEventPkg, { isLoading: isUpdatingEventPkg }] =
    useUpdateEventPackageMutation();
  const [toggleEventPkg] = useToggleActiveEventPackageMutation();
  const [deleteEventPkg] = useDeleteEventPackageMutation();

  const {
    data: storageRes,
    isLoading: storageLoading,
    refetch: refetchStorage,
  } = useGetAllPackagesQuery({ includeInactive: true });
  const [updateStoragePkg] = useUpdatePackageMutation();
  const [deleteStoragePkg] = useDeletePackageMutation();

  const [pkgModalOpen, setPkgModalOpen] = useState(false);
  const [editingPkg, setEditingPkg] = useState<EventPackageItem | null>(null);
  const [pkgForm, setPkgForm] = useState<EventPackageFormState>(INITIAL_PKG_FORM);
  const [deleteEventPkgTarget, setDeleteEventPkgTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [isDeletingEventPkg, setIsDeletingEventPkg] = useState(false);

  const [storageModalOpen, setStorageModalOpen] = useState(false);
  const [editingStoragePlan, setEditingStoragePlan] = useState<any | null>(null);
  const [deleteStorageTarget, setDeleteStorageTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [isDeletingStorage, setIsDeletingStorage] = useState(false);

  const eventPackages = eventPkgsRes?.data || [];
  const eventTypes = eventTypesRes?.data || [];
  const services = servicesRes?.data || [];
  const foodItems = foodRes?.data || [];
  const storagePlans = storageRes?.data || [];

  const filteredEventPackages = useMemo(() => {
    const q = search.trim().toLowerCase();
    return eventPackages.filter((pkg) => {
      const matchesQ =
        !q ||
        pkg.name.toLowerCase().includes(q) ||
        (pkg.eventType?.name || "").toLowerCase().includes(q) ||
        (pkg.subtitle || "").toLowerCase().includes(q);
      const matchesType =
        eventTypeFilter === "ALL" || pkg.eventTypeId === eventTypeFilter;
      return matchesQ && matchesType;
    });
  }, [eventPackages, search, eventTypeFilter]);

  const { paginatedItems: paginatedEventPackages, safePage } = paginateItems(
    filteredEventPackages,
    currentPage
  );

  const openCreateEventPkg = () => {
    setEditingPkg(null);
    setPkgForm({
      ...INITIAL_PKG_FORM,
      eventTypeId: eventTypes[0]?.id || "",
    });
    setPkgModalOpen(true);
  };

  const openEditEventPkg = (pkg: EventPackageItem) => {
    setEditingPkg(pkg);
    setPkgForm(eventPackageToFormState(pkg, false));
    setPkgModalOpen(true);
  };

  const openDuplicateEventPkg = (pkg: EventPackageItem) => {
    setEditingPkg(null);
    setPkgForm(eventPackageToFormState(pkg, true));
    setPkgModalOpen(true);
  };

  const handleSaveEventPkg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !pkgForm.name.trim() ||
      !pkgForm.eventTypeId ||
      !pkgForm.basePrice.trim()
    ) {
      toast.error("Please fill in package name, event type, and base price.");
      return;
    }

    const payload = buildEventPackagePayload(pkgForm);
    try {
      if (editingPkg) {
        await updateEventPkg({ id: editingPkg.id, ...payload }).unwrap();
        toast.success("Event package updated successfully!");
      } else {
        await createEventPkg(payload).unwrap();
        toast.success("Event package created successfully!");
      }
      setPkgModalOpen(false);
      setEditingPkg(null);
      refetchEventPkgs();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to save event package");
    }
  };

  const handleToggleEventPkg = async (id: string) => {
    try {
      await toggleEventPkg(id).unwrap();
      toast.success("Package status updated!");
      refetchEventPkgs();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to update package status");
    }
  };

  const confirmDeleteEventPkg = async () => {
    if (!deleteEventPkgTarget) return;
    setIsDeletingEventPkg(true);
    try {
      await deleteEventPkg(deleteEventPkgTarget.id).unwrap();
      toast.success("Event package deleted!");
      setDeleteEventPkgTarget(null);
      refetchEventPkgs();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to delete event package");
    } finally {
      setIsDeletingEventPkg(false);
    }
  };

  const openCreateStoragePlan = () => {
    setEditingStoragePlan(null);
    setStorageModalOpen(true);
  };

  const openEditStoragePlan = (plan: any) => {
    setEditingStoragePlan(plan);
    setStorageModalOpen(true);
  };

  const openDuplicateStoragePlan = (plan: any) => {
    const { id: _ignored, _count: _c, ...rest } = plan;
    setEditingStoragePlan({
      ...rest,
      name: `${plan.name} (Copy)`,
    });
    setStorageModalOpen(true);
  };

  const handleToggleStorageStatus = async (plan: any) => {
    const nextStatus = plan.status === "INACTIVE" ? "ACTIVE" : "INACTIVE";
    try {
      await updateStoragePkg({ id: plan.id, status: nextStatus }).unwrap();
      toast.success(
        `Storage plan ${nextStatus === "ACTIVE" ? "activated" : "deactivated"}!`
      );
      refetchStorage();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to update storage plan status");
    }
  };

  const confirmDeleteStorage = async () => {
    if (!deleteStorageTarget) return;
    setIsDeletingStorage(true);
    try {
      await deleteStoragePkg(deleteStorageTarget.id).unwrap();
      toast.success("Storage plan deleted!");
      setDeleteStorageTarget(null);
      refetchStorage();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to delete plan");
    } finally {
      setIsDeletingStorage(false);
    }
  };

  return {
    activeTab,
    setActiveTab,
    eventPackages,
    eventTypes,
    services,
    foodItems,
    storagePlans,
    filteredEventPackages,
    paginatedEventPackages,
    safePage,
    eventPkgsLoading,
    storageLoading,
    refetchStorage,
    search,
    setSearch,
    eventTypeFilter,
    setEventTypeFilter,
    setCurrentPage,
    pkgModalOpen,
    setPkgModalOpen,
    editingPkg,
    pkgForm,
    setPkgForm,
    isSavingEventPkg: isCreatingEventPkg || isUpdatingEventPkg,
    deleteEventPkgTarget,
    setDeleteEventPkgTarget,
    isDeletingEventPkg,
    storageModalOpen,
    setStorageModalOpen,
    editingStoragePlan,
    setEditingStoragePlan,
    deleteStorageTarget,
    setDeleteStorageTarget,
    isDeletingStorage,
    openCreateEventPkg,
    openEditEventPkg,
    openDuplicateEventPkg,
    handleSaveEventPkg,
    handleToggleEventPkg,
    confirmDeleteEventPkg,
    openCreateStoragePlan,
    openEditStoragePlan,
    openDuplicateStoragePlan,
    handleToggleStorageStatus,
    confirmDeleteStorage,
  };
}
