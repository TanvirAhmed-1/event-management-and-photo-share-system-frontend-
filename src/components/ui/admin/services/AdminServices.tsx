"use client";

import React, { useEffect, useState } from "react";
import { CalendarClock, Layers, ShieldAlert } from "lucide-react";
import { useAppSelector } from "@/redux/hook";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DeleteConfirmDialog from "@/components/shared/DeleteConfirmDialog";
import ServiceCategoryHeader from "./ServiceCategoryHeader";
import ServicesTable from "./ServicesTable";
import ServiceFormSheet from "./ServiceFormSheet";
import ServiceTiersEditorSheet from "./ServiceTiersEditorSheet";
import ServiceStockManager from "./ServiceStockManager";
import { useAdminServices } from "./useAdminServices";

export default function AdminServices() {
  const user = useAppSelector((state) => state.auth.user);
  const isAuthorized = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
  const ctrl = useAdminServices();
  const [activeTab, setActiveTab] = useState<"catalog" | "stock">("catalog");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const sp = new URLSearchParams(window.location.search);
      if (sp.get("tab") === "stock") {
        setActiveTab("stock");
      }
    }
  }, []);

  if (!isAuthorized) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center">
        <ShieldAlert className="w-10 h-10 text-amber-500 mx-auto mb-3" />
        <h3 className="text-base font-bold text-[#172554]">
          Admin or Super Admin Access Only
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          Only ADMIN and SUPER_ADMIN accounts can manage Event Services.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-5">
      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v === "stock" ? "stock" : "catalog")}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#172554] tracking-tight">
              Event Services &amp; Date-Based Daily Stock
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Configure pricing tiers, per-date stock limits (default 3/day), and track which service is booked on which event &amp; date.
            </p>
          </div>

          <TabsList className="shrink-0">
            <TabsTrigger value="catalog" className="cursor-pointer">
              <Layers className="w-3.5 h-3.5" />
              <span>Service Catalog ({ctrl.services.length})</span>
            </TabsTrigger>
            <TabsTrigger value="stock" className="cursor-pointer">
              <CalendarClock className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span>Daily Stock &amp; Bookings</span>
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="catalog" className="space-y-4 mt-4">
          <ServiceCategoryHeader
            services={ctrl.services}
            categories={ctrl.categories}
            search={ctrl.search}
            categoryFilter={ctrl.categoryFilter}
            pricingModelFilter={ctrl.pricingModelFilter}
            statusFilter={ctrl.statusFilter}
            onSearchChange={(val) => {
              ctrl.setSearch(val);
              ctrl.setCurrentPage(1);
            }}
            onCategoryChange={(val) => {
              ctrl.setCategoryFilter(val);
              ctrl.setCurrentPage(1);
            }}
            onPricingModelChange={(val) => {
              ctrl.setPricingModelFilter(val);
              ctrl.setCurrentPage(1);
            }}
            onStatusChange={(val) => {
              ctrl.setStatusFilter(val);
              ctrl.setCurrentPage(1);
            }}
            onOpenCreate={ctrl.openCreateSheet}
          />

          <ServicesTable
            isLoading={ctrl.isLoading}
            filteredCount={ctrl.filtered.length}
            paginatedServices={ctrl.paginatedServices}
            currentPage={ctrl.safePage}
            onPageChange={ctrl.setCurrentPage}
            onToggleActive={ctrl.handleToggle}
            onOpenPackages={ctrl.setPkgSheetService}
            onEdit={ctrl.openEditSheet}
            onDelete={ctrl.setDeleteTarget}
          />
        </TabsContent>

        <TabsContent value="stock" className="mt-4">
          <ServiceStockManager />
        </TabsContent>
      </Tabs>

      <ServiceFormSheet
        open={ctrl.sheetOpen}
        onOpenChange={ctrl.setSheetOpen}
        editingService={ctrl.editingService}
        form={ctrl.form}
        setForm={ctrl.setForm}
        categories={ctrl.categories}
        storagePlans={ctrl.storagePlans}
        isSaving={ctrl.isSaving}
        isCreatingCategory={ctrl.isCreatingCategory}
        onCreateCategory={ctrl.handleCreateQuickCategory}
        onSubmit={ctrl.handleSaveService}
      />

      <ServiceTiersEditorSheet
        service={ctrl.activePkgService}
        onClose={() => ctrl.setPkgSheetService(null)}
        onDeletePkg={ctrl.setDeletePkgTarget}
        onRefetch={ctrl.refetch}
      />

      <DeleteConfirmDialog
        open={Boolean(ctrl.deleteTarget)}
        onOpenChange={(open) => !open && ctrl.setDeleteTarget(null)}
        title="Delete Event Service?"
        description={`Are you sure you want to delete "${ctrl.deleteTarget?.name || ""}"? Any unassigned package links will also be removed.`}
        isLoading={ctrl.isDeleting}
        onConfirm={ctrl.confirmDeleteService}
      />

      <DeleteConfirmDialog
        open={Boolean(ctrl.deletePkgTarget)}
        onOpenChange={(open) => !open && ctrl.setDeletePkgTarget(null)}
        title="Delete Service Package?"
        description={`Are you sure you want to delete package "${ctrl.deletePkgTarget?.name || ""}"?`}
        isLoading={ctrl.isDeletingPkg}
        onConfirm={ctrl.confirmDeletePackage}
      />
    </div>
  );
}
