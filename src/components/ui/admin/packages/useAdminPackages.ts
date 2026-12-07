"use client";

import { useMemo, useState } from "react";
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
  const [activeTab, setActiveTab] = useState<PackageTab>("EVENT_PACKAGES");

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
  } = useGetAllPackagesQuery(undefined);
  const [deleteStoragePkg] = useDeletePackageMutation();

  const [search, setSearch] = useState("");
  const [eventTypeFilter, setEventTypeFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);

  const [pkgModalOpen, setPkgModalOpen] = useState(false);
  const [editingPkg, setEditingPkg] = useState<EventPackageItem | null>(null);
  const [pkgForm, setPkgForm] = useState<EventPackageFormState>(INITIAL_PKG_FORM);
  const [deleteEventPkgTarget, setDeleteEventPkgTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [isDeletingEventPkg, setIsDeletingEventPkg] = useState(false);

  const [storageModalOpen, setStorageModalOpen] = useState(false);
  const [deleteStorageId, setDeleteStorageId] = useState<string | null>(null);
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

  const confirmDeleteStorage = async () => {
    if (!deleteStorageId) return;
    setIsDeletingStorage(true);
    try {
      await deleteStoragePkg(deleteStorageId).unwrap();
      toast.success("Storage plan deleted!");
      setDeleteStorageId(null);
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
    deleteStorageId,
    setDeleteStorageId,
    isDeletingStorage,
    openCreateEventPkg,
    openEditEventPkg,
    openDuplicateEventPkg,
    handleSaveEventPkg,
    handleToggleEventPkg,
    confirmDeleteEventPkg,
    confirmDeleteStorage,
  };
}
