"use client";

import React, { useMemo, useState } from "react";
import {
  useGetAllFoodItemsQuery,
  useGetAllFoodCategoriesQuery,
  useToggleActiveFoodItemMutation,
  useCreateFoodItemMutation,
  useUpdateFoodItemMutation,
  useDeleteFoodItemMutation,
  FoodItem,
} from "@/redux/features/food/foodApi";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { setFoodFilter } from "@/redux/features/admin/adminSlice";
import { ShieldAlert } from "lucide-react";
import DeleteConfirmDialog from "@/components/shared/DeleteConfirmDialog";
import { paginateItems } from "@/components/shared/TablePagination";
import toast from "react-hot-toast";
import FoodCategoryBar from "./FoodCategoryBar";
import FoodItemsTable from "./FoodItemsTable";
import FoodItemFormSheet from "./FoodItemFormSheet";
import {
  FoodFormState,
  FoodStatusFilter,
  INITIAL_FOOD_FORM,
  buildFoodPayload,
  foodItemToFormState,
} from "./foodCatalogUtils";

export default function AdminFoodCatalog() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const {
    search,
    categoryId: categoryFilter,
    status: statusFilter,
    page: currentPage,
  } = useAppSelector((state) => state.admin.foodFilter);

  const setSearch = (val: string) =>
    dispatch(setFoodFilter({ search: val, page: 1 }));
  const setCategoryFilter = (val: string) =>
    dispatch(setFoodFilter({ categoryId: val, page: 1 }));
  const setStatusFilter = (val: FoodStatusFilter) =>
    dispatch(setFoodFilter({ status: val, page: 1 }));
  const setCurrentPage = (page: number) =>
    dispatch(setFoodFilter({ page }));
  const isAuthorized = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

  const {
    data: foodRes,
    isLoading,
    refetch,
  } = useGetAllFoodItemsQuery({ includeInactive: true });
  const { data: categoriesRes, refetch: refetchCategories } =
    useGetAllFoodCategoriesQuery({ includeInactive: true });

  const [toggleActive] = useToggleActiveFoodItemMutation();
  const [createFoodItem, { isLoading: isCreating }] = useCreateFoodItemMutation();
  const [updateFoodItem, { isLoading: isUpdating }] = useUpdateFoodItemMutation();
  const [deleteFoodItem] = useDeleteFoodItemMutation();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<FoodItem | null>(null);
  const [form, setForm] = useState<FoodFormState>(INITIAL_FOOD_FORM);
  const [showNewCategory, setShowNewCategory] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const items = foodRes?.data || [];
  const categories = categoriesRes?.data || [];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((f) => {
      const matchesQuery =
        !q ||
        f.name.toLowerCase().includes(q) ||
        f.slug.toLowerCase().includes(q) ||
        (f.category?.name || "").toLowerCase().includes(q) ||
        (f.description || "").toLowerCase().includes(q);

      const matchesCategory =
        categoryFilter === "ALL" || f.categoryId === categoryFilter;

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && f.isActive) ||
        (statusFilter === "INACTIVE" && !f.isActive);

      return matchesQuery && matchesCategory && matchesStatus;
    });
  }, [items, search, categoryFilter, statusFilter]);

  const { paginatedItems: paginatedFood, safePage } = paginateItems(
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
          Only ADMIN and SUPER_ADMIN accounts can manage the Food &amp; Catering Catalog.
        </p>
      </div>
    );
  }

  const openCreateModal = () => {
    setEditingItem(null);
    setForm(INITIAL_FOOD_FORM);
    setShowNewCategory(false);
    setModalOpen(true);
  };

  const openEditModal = (f: FoodItem) => {
    setEditingItem(f);
    setForm(foodItemToFormState(f));
    setShowNewCategory(false);
    setModalOpen(true);
  };

  const handleToggle = async (id: string) => {
    try {
      await toggleActive(id).unwrap();
      toast.success("Food item status updated!");
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to update food item");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteFoodItem(deleteTarget.id).unwrap();
      toast.success("Food item deleted successfully!");
      setDeleteTarget(null);
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to delete food item");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.categoryId || !form.pricePerPerson.trim()) {
      toast.error("Please fill in item name, category, and price per person.");
      return;
    }

    const payload = buildFoodPayload(form);

    try {
      if (editingItem) {
        await updateFoodItem({
          id: editingItem.id,
          ...payload,
          isActive: form.isActive,
        }).unwrap();
        toast.success("Food item updated successfully!");
      } else {
        await createFoodItem(payload).unwrap();
        toast.success("Food item added successfully!");
      }
      setModalOpen(false);
      setEditingItem(null);
      setForm(INITIAL_FOOD_FORM);
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to save food item");
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
      <FoodCategoryBar
        onOpenCreate={openCreateModal}
        search={search}
        onSearchChange={setSearch}
        categoryFilter={categoryFilter}
        onCategoryFilterChange={setCategoryFilter}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        categories={categories}
      />

      <FoodItemsTable
        isLoading={isLoading}
        filteredCount={filtered.length}
        paginatedFood={paginatedFood}
        safePage={safePage}
        onPageChange={setCurrentPage}
        onToggleActive={handleToggle}
        onOpenEdit={openEditModal}
        onOpenDelete={setDeleteTarget}
      />

      <FoodItemFormSheet
        open={modalOpen}
        onOpenChange={setModalOpen}
        editingItem={editingItem}
        form={form}
        setForm={setForm}
        categories={categories}
        onCategoryCreated={refetchCategories}
        showNewCategory={showNewCategory}
        setShowNewCategory={setShowNewCategory}
        onSubmit={handleSave}
        isSubmitting={isCreating || isUpdating}
      />

      <DeleteConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Food Item?"
        description={`Are you sure you want to delete "${deleteTarget?.name || ""}"? This action cannot be undone.`}
        isLoading={isDeleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
