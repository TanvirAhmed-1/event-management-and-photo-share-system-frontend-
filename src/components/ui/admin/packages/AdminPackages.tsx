"use client";

import React from "react";
import { Database, Package, Plus } from "lucide-react";
import DeleteConfirmDialog from "@/components/shared/DeleteConfirmDialog";
import EventPackagesSection from "./EventPackagesSection";
import EventPackageFormSheet from "./EventPackageFormSheet";
import StoragePlansSection from "./StoragePlansSection";
import StoragePlanFormSheet from "./StoragePlanFormSheet";
import { useAdminPackages } from "./useAdminPackages";

export default function AdminPackages() {
  const ctrl = useAdminPackages();

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-5">
      {/* Top Tabs & Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2 bg-slate-100/80 p-1 rounded-xl self-start">
          <button
            type="button"
            onClick={() => ctrl.setActiveTab("EVENT_PACKAGES")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
              ctrl.activeTab === "EVENT_PACKAGES"
                ? "bg-white text-[#7C3AED] shadow-xs"
                : "text-slate-600 hover:text-[#172554]"
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>
              Event Celebration Packages ({ctrl.eventPackages.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => ctrl.setActiveTab("STORAGE_PLANS")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
              ctrl.activeTab === "STORAGE_PLANS"
                ? "bg-white text-[#7C3AED] shadow-xs"
                : "text-slate-600 hover:text-[#172554]"
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>AI Storage Quotas ({ctrl.storagePlans.length})</span>
          </button>
        </div>

        {ctrl.activeTab === "EVENT_PACKAGES" ? (
          <button
            type="button"
            onClick={ctrl.openCreateEventPkg}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold shadow-xs transition self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Create Event Package</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={ctrl.openCreateStoragePlan}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold shadow-xs transition self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>New Storage Plan</span>
          </button>
        )}
      </div>

      {ctrl.activeTab === "EVENT_PACKAGES" ? (
        <EventPackagesSection
          eventPackages={ctrl.eventPackages}
          filteredCount={ctrl.filteredEventPackages.length}
          paginatedEventPackages={ctrl.paginatedEventPackages}
          eventTypes={ctrl.eventTypes}
          isLoading={ctrl.eventPkgsLoading}
          search={ctrl.search}
          eventTypeFilter={ctrl.eventTypeFilter}
          currentPage={ctrl.safePage}
          onSearchChange={(val) => {
            ctrl.setSearch(val);
            ctrl.setCurrentPage(1);
          }}
          onEventTypeChange={(val) => {
            ctrl.setEventTypeFilter(val);
            ctrl.setCurrentPage(1);
          }}
          onPageChange={ctrl.setCurrentPage}
          onToggleActive={ctrl.handleToggleEventPkg}
          onDuplicate={ctrl.openDuplicateEventPkg}
          onEdit={ctrl.openEditEventPkg}
          onDelete={ctrl.setDeleteEventPkgTarget}
        />
      ) : (
        <StoragePlansSection
          storagePlans={ctrl.storagePlans}
          isLoading={ctrl.storageLoading}
          onEdit={ctrl.openEditStoragePlan}
          onDuplicate={ctrl.openDuplicateStoragePlan}
          onToggleStatus={ctrl.handleToggleStorageStatus}
          onDelete={ctrl.setDeleteStorageTarget}
        />
      )}

      <EventPackageFormSheet
        open={ctrl.pkgModalOpen}
        onOpenChange={ctrl.setPkgModalOpen}
        editingPkg={ctrl.editingPkg}
        pkgForm={ctrl.pkgForm}
        setPkgForm={ctrl.setPkgForm}
        eventTypes={ctrl.eventTypes}
        services={ctrl.services}
        foodItems={ctrl.foodItems}
        isSaving={ctrl.isSavingEventPkg}
        onSubmit={ctrl.handleSaveEventPkg}
      />

      <StoragePlanFormSheet
        open={ctrl.storageModalOpen}
        onOpenChange={(open) => {
          ctrl.setStorageModalOpen(open);
          if (!open) ctrl.setEditingStoragePlan(null);
        }}
        editingPlan={ctrl.editingStoragePlan}
        onSaved={ctrl.refetchStorage}
      />

      <DeleteConfirmDialog
        open={Boolean(ctrl.deleteEventPkgTarget)}
        onOpenChange={(open) => !open && ctrl.setDeleteEventPkgTarget(null)}
        title="Delete Event Package?"
        description={`Are you sure you want to delete "${ctrl.deleteEventPkgTarget?.name || ""}"?`}
        isLoading={ctrl.isDeletingEventPkg}
        onConfirm={ctrl.confirmDeleteEventPkg}
      />

      <DeleteConfirmDialog
        open={Boolean(ctrl.deleteStorageTarget)}
        onOpenChange={(open) => !open && ctrl.setDeleteStorageTarget(null)}
        title="Delete Storage Plan?"
        description={`Are you sure you want to delete "${ctrl.deleteStorageTarget?.name || ""}"? Any subscribed users will be safely detached from this plan.`}
        isLoading={ctrl.isDeletingStorage}
        onConfirm={ctrl.confirmDeleteStorage}
      />
    </div>
  );
}
