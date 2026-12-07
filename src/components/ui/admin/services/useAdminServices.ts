"use client";

import { useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { setServicesFilter } from "@/redux/features/admin/adminSlice";
import toast from "react-hot-toast";
import {
  useGetAllServicesQuery,
  useGetAllCategoriesQuery,
  useCreateCategoryMutation,
  useToggleActiveServiceMutation,
  useCreateServiceMutation,
  useUpdateServiceMutation,
  useDeleteServiceMutation,
  useDeleteServicePackageMutation,
  ServiceItem,
} from "@/redux/features/serviceCatalog/serviceCatalogApi";
import { useGetAllPackagesQuery } from "@/redux/features/package/packageApi";
import { paginateItems } from "@/components/shared/TablePagination";
import {
  INITIAL_SERVICE_FORM,
  ServiceFormState,
  ServiceStatusFilter,
  buildServicePayload,
  serviceToFormState,
} from "./serviceUtils";

export function useAdminServices() {
  const { data: servicesRes, isLoading, refetch } = useGetAllServicesQuery({
    includeInactive: true,
  });
  const { data: categoriesRes, refetch: refetchCategories } =
    useGetAllCategoriesQuery({ includeInactive: true });
  const { data: storagePlansRes } = useGetAllPackagesQuery(undefined);

  const [toggleActive] = useToggleActiveServiceMutation();
  const [createService, { isLoading: isCreating }] = useCreateServiceMutation();
  const [updateService, { isLoading: isUpdating }] = useUpdateServiceMutation();
  const [deleteService] = useDeleteServiceMutation();
  const [createCategory, { isLoading: isCreatingCategory }] =
    useCreateCategoryMutation();
  const [deleteServicePackage] = useDeleteServicePackageMutation();

  const dispatch = useAppDispatch();
  const {
    search,
    categoryId: categoryFilter,
    pricingModel: pricingModelFilter,
    status: statusFilter,
    page: currentPage,
  } = useAppSelector((state) => state.admin.servicesFilter);

  const setSearch = (val: string) =>
    dispatch(setServicesFilter({ search: val, page: 1 }));
  const setCategoryFilter = (val: string) =>
    dispatch(setServicesFilter({ categoryId: val, page: 1 }));
  const setPricingModelFilter = (val: string) =>
    dispatch(setServicesFilter({ pricingModel: val, page: 1 }));
  const setStatusFilter = (val: ServiceStatusFilter) =>
    dispatch(setServicesFilter({ status: val, page: 1 }));
  const setCurrentPage = (page: number) =>
    dispatch(setServicesFilter({ page }));

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [form, setForm] = useState<ServiceFormState>(INITIAL_SERVICE_FORM);

  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [pkgSheetService, setPkgSheetService] = useState<ServiceItem | null>(null);
  const [deletePkgTarget, setDeletePkgTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [isDeletingPkg, setIsDeletingPkg] = useState(false);

  const services = servicesRes?.data || [];
  const categories = categoriesRes?.data || [];
  const storagePlans = storagePlansRes?.data || [];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter((s) => {
      const matchesQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.slug.toLowerCase().includes(q) ||
        (s.category?.name || "").toLowerCase().includes(q) ||
        (s.description || "").toLowerCase().includes(q);
      const matchesCategory =
        categoryFilter === "ALL" || s.categoryId === categoryFilter;
      const matchesPricing =
        pricingModelFilter === "ALL" || s.pricingModel === pricingModelFilter;
      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && s.isActive) ||
        (statusFilter === "INACTIVE" && !s.isActive);
      return matchesQuery && matchesCategory && matchesPricing && matchesStatus;
    });
  }, [services, search, categoryFilter, pricingModelFilter, statusFilter]);

  const { paginatedItems: paginatedServices, safePage } = paginateItems(
    filtered,
    currentPage
  );

  const openCreateSheet = () => {
    setEditingService(null);
    setForm(INITIAL_SERVICE_FORM);
    setSheetOpen(true);
  };

  const openEditSheet = (s: ServiceItem) => {
    setEditingService(s);
    setForm(serviceToFormState(s));
    setSheetOpen(true);
  };

  const handleCreateQuickCategory = async (name: string): Promise<boolean> => {
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      toast.error("Category name must be at least 2 characters.");
      return false;
    }
    try {
      const res = await createCategory({ name: trimmed }).unwrap();
      toast.success(`Category "${trimmed}" created!`);
      await refetchCategories();
      if (res?.data?.id) {
        setForm((prev) => ({ ...prev, categoryId: res.data.id }));
      }
      return true;
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to create category");
      return false;
    }
  };

  const handleToggle = async (id: string) => {
    try {
      await toggleActive(id).unwrap();
      toast.success("Service status updated!");
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to update service");
    }
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Service name is required.");
      return;
    }
    if (form.pricingModel !== "CUSTOM_QUOTATION" && !form.basePrice.trim()) {
      toast.error("Base price is required for this pricing model.");
      return;
    }
    const payload = buildServicePayload(form);
    try {
      if (editingService) {
        await updateService({
          id: editingService.id,
          ...payload,
          isActive: form.isActive,
        }).unwrap();
        toast.success("Service updated successfully!");
      } else {
        await createService(payload).unwrap();
        toast.success("Service created successfully!");
      }
      setSheetOpen(false);
      setEditingService(null);
      setForm(INITIAL_SERVICE_FORM);
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to save service");
    }
  };

  const confirmDeleteService = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteService(deleteTarget.id).unwrap();
      toast.success("Service deleted successfully!");
      setDeleteTarget(null);
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to delete service");
    } finally {
      setIsDeleting(false);
    }
  };

  const activePkgService = pkgSheetService
    ? services.find((s) => s.id === pkgSheetService.id) || pkgSheetService
    : null;

  const confirmDeletePackage = async () => {
    if (!deletePkgTarget) return;
    setIsDeletingPkg(true);
    try {
      await deleteServicePackage(deletePkgTarget.id).unwrap();
      toast.success("Service package deleted!");
      setDeletePkgTarget(null);
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to delete package");
    } finally {
      setIsDeletingPkg(false);
    }
  };

  return {
    services,
    categories,
    storagePlans,
    filtered,
    paginatedServices,
    safePage,
    isLoading,
    refetch,
    search,
    setSearch,
    categoryFilter,
    setCategoryFilter,
    pricingModelFilter,
    setPricingModelFilter,
    statusFilter,
    setStatusFilter,
    setCurrentPage,
    sheetOpen,
    setSheetOpen,
    editingService,
    form,
    setForm,
    isSaving: isCreating || isUpdating,
    isCreatingCategory,
    deleteTarget,
    setDeleteTarget,
    isDeleting,
    activePkgService,
    setPkgSheetService,
    deletePkgTarget,
    setDeletePkgTarget,
    isDeletingPkg,
    openCreateSheet,
    openEditSheet,
    handleCreateQuickCategory,
    handleToggle,
    handleSaveService,
    confirmDeleteService,
    confirmDeletePackage,
  };
}
