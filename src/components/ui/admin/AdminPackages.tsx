"use client";

import React, { useMemo, useState } from "react";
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
  useCreatePackageMutation,
  useDeletePackageMutation,
} from "@/redux/features/package/packageApi";
import {
  Plus,
  Trash2,
  Database,
  HardDrive,
  Check,
  Package,
  Search,
  Pencil,
  CheckCircle,
  XCircle,
  Users,
  Sparkles,
  Wrench,
  Utensils,
  Copy,
  Calculator,
} from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import DeleteConfirmDialog from "@/components/shared/DeleteConfirmDialog";
import CloudinaryImageUpload from "@/components/shared/CloudinaryImageUpload";
import TableThumbnail from "@/components/shared/TableThumbnail";
import TablePagination, { paginateItems } from "@/components/shared/TablePagination";
import toast from "react-hot-toast";

interface EventPackageFormState {
  name: string;
  subtitle: string;
  badge: string;
  eventTypeId: string;
  coverImage: string;
  description: string;
  basePrice: string;
  pricePerPerson: string;
  includedGuests: string;
  minGuests: string;
  maxGuests: string;
  featuresText: string;
  includedServiceIds: string[];
  includedFoodItemIds: string[];
  includesAiPhotoShare: boolean;
  isFeatured: boolean;
  isActive: boolean;
}

const INITIAL_PKG_FORM: EventPackageFormState = {
  name: "",
  subtitle: "",
  badge: "Most Popular",
  eventTypeId: "",
  coverImage: "",
  description: "",
  basePrice: "55000",
  pricePerPerson: "450",
  includedGuests: "100",
  minGuests: "20",
  maxGuests: "500",
  featuresText: "",
  includedServiceIds: [],
  includedFoodItemIds: [],
  includesAiPhotoShare: true,
  isFeatured: true,
  isActive: true,
};

export default function AdminPackages() {
  const [activeTab, setActiveTab] = useState<"EVENT_PACKAGES" | "STORAGE_PLANS">(
    "EVENT_PACKAGES"
  );

  // Event-Based Packages queries & mutations
  const {
    data: eventPkgsRes,
    isLoading: eventPkgsLoading,
    refetch: refetchEventPkgs,
  } = useGetAllEventPackagesQuery({ includeInactive: true });
  const { data: eventTypesRes } = useGetAllEventTypesQuery({ includeInactive: true });
  const { data: servicesRes } = useGetAllServicesQuery({ includeInactive: false });
  const { data: foodRes } = useGetAllFoodItemsQuery({ includeInactive: false });

  const [createEventPkg, { isLoading: isCreatingEventPkg }] =
    useCreateEventPackageMutation();
  const [updateEventPkg, { isLoading: isUpdatingEventPkg }] =
    useUpdateEventPackageMutation();
  const [toggleEventPkg] = useToggleActiveEventPackageMutation();
  const [deleteEventPkg] = useDeleteEventPackageMutation();

  // Storage plans queries & mutations
  const {
    data: storageRes,
    isLoading: storageLoading,
    refetch: refetchStorage,
  } = useGetAllPackagesQuery(undefined);
  const [createStoragePkg, { isLoading: isCreatingStorage }] =
    useCreatePackageMutation();
  const [deleteStoragePkg] = useDeletePackageMutation();

  // Event package states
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

  // Storage plan states
  const [storageModalOpen, setStorageModalOpen] = useState(false);
  const [deleteStorageId, setDeleteStorageId] = useState<string | null>(null);
  const [isDeletingStorage, setIsDeletingStorage] = useState(false);
  const [storageName, setStorageName] = useState("");
  const [storageLimitMB, setStorageLimitMB] = useState("");
  const [storagePrice, setStoragePrice] = useState("");
  const [durationDays, setDurationDays] = useState("30");
  const [storageDesc, setStorageDesc] = useState("");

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
    setPkgForm({
      name: pkg.name || "",
      subtitle: pkg.subtitle || "",
      badge: pkg.badge || "",
      eventTypeId: pkg.eventTypeId || "",
      coverImage: pkg.coverImage || "",
      description: pkg.description || "",
      basePrice: String(pkg.basePrice ?? 0),
      pricePerPerson: String(pkg.pricePerPerson ?? 0),
      includedGuests: String(pkg.includedGuests ?? 100),
      minGuests: String(pkg.minGuests ?? 20),
      maxGuests: pkg.maxGuests ? String(pkg.maxGuests) : "",
      featuresText: Array.isArray(pkg.features) ? pkg.features.join("\n") : "",
      includedServiceIds: Array.isArray(pkg.includedServiceIds)
        ? pkg.includedServiceIds
        : [],
      includedFoodItemIds: Array.isArray(pkg.includedFoodItemIds)
        ? pkg.includedFoodItemIds
        : [],
      includesAiPhotoShare: Boolean(pkg.includesAiPhotoShare),
      isFeatured: Boolean(pkg.isFeatured),
      isActive: Boolean(pkg.isActive),
    });
    setPkgModalOpen(true);
  };

  const openDuplicateEventPkg = (pkg: EventPackageItem) => {
    setEditingPkg(null);
    setPkgForm({
      name: `${pkg.name} (Copy)`,
      subtitle: pkg.subtitle || "",
      badge: pkg.badge || "",
      eventTypeId: pkg.eventTypeId || "",
      coverImage: pkg.coverImage || "",
      description: pkg.description || "",
      basePrice: String(pkg.basePrice ?? 0),
      pricePerPerson: String(pkg.pricePerPerson ?? 0),
      includedGuests: String(pkg.includedGuests ?? 100),
      minGuests: String(pkg.minGuests ?? 20),
      maxGuests: pkg.maxGuests ? String(pkg.maxGuests) : "",
      featuresText: Array.isArray(pkg.features) ? pkg.features.join("\n") : "",
      includedServiceIds: Array.isArray(pkg.includedServiceIds)
        ? pkg.includedServiceIds
        : [],
      includedFoodItemIds: Array.isArray(pkg.includedFoodItemIds)
        ? pkg.includedFoodItemIds
        : [],
      includesAiPhotoShare: Boolean(pkg.includesAiPhotoShare),
      isFeatured: Boolean(pkg.isFeatured),
      isActive: true,
    });
    setPkgModalOpen(true);
  };

  // Group Services & Food Items by Category for the Modal
  const groupedServices = useMemo(() => {
    const map = new Map<string, { categoryName: string; items: typeof services }>();
    for (const srv of services) {
      const catName = srv.category?.name || "General Services";
      if (!map.has(catName)) map.set(catName, { categoryName: catName, items: [] });
      map.get(catName)!.items.push(srv);
    }
    return Array.from(map.values());
  }, [services]);

  const groupedFoods = useMemo(() => {
    const map = new Map<string, { categoryName: string; items: typeof foodItems }>();
    for (const fi of foodItems) {
      const catName = fi.category?.name || "General Catering";
      if (!map.has(catName)) map.set(catName, { categoryName: catName, items: [] });
      map.get(catName)!.items.push(fi);
    }
    return Array.from(map.values());
  }, [foodItems]);

  // Live Package Value Estimator inside Create/Edit Modal
  const packageValueEstimate = useMemo(() => {
    const guests = parseInt(pkgForm.includedGuests, 10) || 100;
    const base = parseFloat(pkgForm.basePrice) || 0;
    const servicesSum = pkgForm.includedServiceIds.reduce((sum, sId) => {
      const srv = services.find((s) => s.id === sId);
      if (!srv) return sum;
      const rate = Number(srv.basePrice || 0);
      return sum + (srv.pricingModel === "PER_PERSON" ? rate * guests : rate);
    }, 0);
    const foodsPerGuest = pkgForm.includedFoodItemIds.reduce((sum, fId) => {
      const fi = foodItems.find((f) => f.id === fId);
      return sum + Number(fi?.pricePerPerson || 0);
    }, 0);
    const standaloneTotal = servicesSum + foodsPerGuest * guests;
    const savings = Math.max(0, standaloneTotal - base);
    const savingsPct =
      standaloneTotal > 0 ? Math.round((savings / standaloneTotal) * 100) : 0;
    return { guests, base, standaloneTotal, savings, savingsPct, foodsPerGuest };
  }, [
    pkgForm.includedServiceIds,
    pkgForm.includedFoodItemIds,
    pkgForm.includedGuests,
    pkgForm.basePrice,
    services,
    foodItems,
  ]);

  const toggleServiceId = (id: string) => {
    setPkgForm((prev) => ({
      ...prev,
      includedServiceIds: prev.includedServiceIds.includes(id)
        ? prev.includedServiceIds.filter((s) => s !== id)
        : [...prev.includedServiceIds, id],
    }));
  };

  const toggleFoodId = (id: string) => {
    setPkgForm((prev) => ({
      ...prev,
      includedFoodItemIds: prev.includedFoodItemIds.includes(id)
        ? prev.includedFoodItemIds.filter((f) => f !== id)
        : [...prev.includedFoodItemIds, id],
    }));
  };

  const handleSaveEventPkg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pkgForm.name.trim() || !pkgForm.eventTypeId || !pkgForm.basePrice.trim()) {
      toast.error("Please fill in package name, event type, and base price.");
      return;
    }

    const payload = {
      name: pkgForm.name.trim(),
      subtitle: pkgForm.subtitle.trim() || null,
      badge: pkgForm.badge.trim() || null,
      eventTypeId: pkgForm.eventTypeId,
      coverImage: pkgForm.coverImage.trim() || null,
      description: pkgForm.description.trim() || null,
      basePrice: parseFloat(pkgForm.basePrice) || 0,
      pricePerPerson: parseFloat(pkgForm.pricePerPerson) || 0,
      includedGuests: parseInt(pkgForm.includedGuests, 10) || 100,
      minGuests: parseInt(pkgForm.minGuests, 10) || 20,
      maxGuests: pkgForm.maxGuests.trim()
        ? parseInt(pkgForm.maxGuests, 10)
        : null,
      features: pkgForm.featuresText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      includedServiceIds: pkgForm.includedServiceIds,
      includedFoodItemIds: pkgForm.includedFoodItemIds,
      includesAiPhotoShare: pkgForm.includesAiPhotoShare,
      isFeatured: pkgForm.isFeatured,
      isActive: pkgForm.isActive,
    };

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

  const handleCreateStoragePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storageName || !storageLimitMB || storagePrice === "") {
      toast.error("Please fill in all required fields.");
      return;
    }
    try {
      await createStoragePkg({
        name: storageName,
        storageLimitMB: parseFloat(storageLimitMB),
        price: parseFloat(storagePrice),
        durationDays: parseInt(durationDays, 10) || 30,
        description: storageDesc
          ? storageDesc.split("\n").filter(Boolean)
          : ["AI Facial Recognition", "ZIP Download Stream"],
      }).unwrap();
      toast.success("Storage plan created successfully!");
      setStorageName("");
      setStorageLimitMB("");
      setStoragePrice("");
      setStorageDesc("");
      setStorageModalOpen(false);
      refetchStorage();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to create plan");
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

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-5">
      {/* Top Tabs & Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2 bg-slate-100/80 p-1 rounded-xl self-start">
          <button
            type="button"
            onClick={() => setActiveTab("EVENT_PACKAGES")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
              activeTab === "EVENT_PACKAGES"
                ? "bg-white text-[#7C3AED] shadow-xs"
                : "text-slate-600 hover:text-[#172554]"
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Event Celebration Packages ({eventPackages.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("STORAGE_PLANS")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
              activeTab === "STORAGE_PLANS"
                ? "bg-white text-[#7C3AED] shadow-xs"
                : "text-slate-600 hover:text-[#172554]"
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>AI Storage Quotas ({storagePlans.length})</span>
          </button>
        </div>

        {activeTab === "EVENT_PACKAGES" ? (
          <button
            type="button"
            onClick={openCreateEventPkg}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold shadow-xs transition self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Create Event Package</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setStorageModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold shadow-xs transition self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>New Storage Plan</span>
          </button>
        )}
      </div>

      {activeTab === "EVENT_PACKAGES" ? (
        <div className="space-y-4">
          {/* Category Filter Pills + Search Filter Bar */}
          <div className="space-y-3 rounded-xl border border-slate-200/70 bg-slate-50/70 p-3">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              <button
                type="button"
                onClick={() => {
                  setEventTypeFilter("ALL");
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  eventTypeFilter === "ALL"
                    ? "bg-[#172554] text-white shadow-2xs"
                    : "bg-white text-slate-600 hover:bg-purple-50 border border-slate-200"
                }`}
              >
                All Categories ({eventPackages.length})
              </button>
              {eventTypes.map((et) => {
                const count = eventPackages.filter((p) => p.eventTypeId === et.id).length;
                const active = eventTypeFilter === et.id;
                return (
                  <button
                    key={et.id}
                    type="button"
                    onClick={() => {
                      setEventTypeFilter(et.id);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                      active
                        ? "bg-[#7C3AED] text-white shadow-2xs"
                        : "bg-white text-slate-600 hover:bg-purple-50 border border-slate-200"
                    }`}
                  >
                    {et.name} ({count})
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  type="text"
                  placeholder="Search package name, event type..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="pl-9 h-9 text-xs bg-white w-full"
                />
              </div>

              <Select
                value={eventTypeFilter}
                onValueChange={(v) => {
                  setEventTypeFilter(v);
                  setCurrentPage(1);
                }}
                className="w-full sm:w-52 shrink-0"
              >
                <SelectTrigger className="h-9 text-xs bg-white">
                  <SelectValue placeholder="All Event Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Event Types</SelectItem>
                  {eventTypes.map((et) => (
                    <SelectItem key={et.id} value={et.id}>
                      {et.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Shadcn Table */}
          <div className="rounded-xl border border-slate-200/80 overflow-hidden">
            <Table className="text-xs">
              <TableHeader className="bg-slate-50/90">
                <TableRow className="hover:bg-slate-50/90">
                  <TableHead>Package</TableHead>
                  <TableHead>Event Type</TableHead>
                  <TableHead>Pricing</TableHead>
                  <TableHead>Bundled Items</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {eventPkgsLoading ? (
                  [1, 2, 3, 4].map((i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={6} className="py-6">
                        <div className="w-full h-6 rounded bg-slate-100 animate-pulse" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : paginatedEventPackages.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="py-12 text-center text-slate-400">
                      No event packages found.
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedEventPackages.map((pkg) => (
                    <TableRow key={pkg.id}>
                      <TableCell className="py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                            <TableThumbnail src={pkg.coverImage} alt={pkg.name} />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-[#172554] truncate max-w-[200px]">
                                {pkg.name}
                              </span>
                              {pkg.badge && (
                                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[9px] font-extrabold">
                                  {pkg.badge}
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-slate-400 block truncate max-w-[240px]">
                              {pkg.subtitle || pkg.slug}
                            </span>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-purple-50 text-[#7C3AED] text-[10px] font-bold">
                          {pkg.eventType?.name || "Event"}
                        </span>
                      </TableCell>

                      <TableCell>
                        <div className="font-extrabold text-[#172554]">
                          ৳{Number(pkg.basePrice || 0).toLocaleString()}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          Includes {pkg.includedGuests} guests · +৳
                          {Number(pkg.pricePerPerson || 0).toLocaleString()}/extra
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-wrap gap-1.5">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-semibold">
                            <Wrench className="w-3 h-3 text-[#7C3AED]" />
                            {pkg.includedServiceIds?.length || 0} Services
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 text-[10px] font-semibold">
                            <Utensils className="w-3 h-3" />
                            {pkg.includedFoodItemIds?.length || 0} Dishes
                          </span>
                          {pkg.includesAiPhotoShare && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-violet-50 text-violet-700 text-[10px] font-semibold">
                              <Sparkles className="w-3 h-3" />
                              AI Photo
                            </span>
                          )}
                        </div>
                      </TableCell>

                      <TableCell>
                        <button
                          type="button"
                          onClick={() => handleToggleEventPkg(pkg.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold transition ${
                            pkg.isActive
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-red-50 text-red-700 border border-red-200"
                          }`}
                        >
                          {pkg.isActive ? (
                            <CheckCircle className="w-3 h-3" />
                          ) : (
                            <XCircle className="w-3 h-3" />
                          )}
                          <span>{pkg.isActive ? "ACTIVE" : "INACTIVE"}</span>
                        </button>
                      </TableCell>

                      <TableCell className="text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => openDuplicateEventPkg(pkg)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 transition"
                            title="Duplicate package"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditEventPkg(pkg)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-[#7C3AED] hover:bg-violet-50 transition"
                            title="Edit package"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteEventPkgTarget({ id: pkg.id, name: pkg.name })
                            }
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                            title="Delete package"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <TablePagination
            currentPage={safePage}
            totalItems={filteredEventPackages.length}
            onPageChange={setCurrentPage}
          />
        </div>
      ) : (
        /* Tab 2: AI Photo Storage Plans */
        <div>
          {storageLoading ? (
            <div className="py-12 text-center text-xs text-slate-400">
              Loading storage plans...
            </div>
          ) : storagePlans.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              No storage plans created yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {storagePlans.map((pkg: any) => (
                <div
                  key={pkg.id}
                  className="flex flex-col justify-between p-5 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:shadow-lg transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h4 className="text-base font-bold text-[#172554]">{pkg.name}</h4>
                      <button
                        type="button"
                        onClick={() => setDeleteStorageId(pkg.id)}
                        className="p-1 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-baseline gap-1">
                      <span className="text-2xl font-extrabold text-[#7C3AED]">
                        {pkg.price === 0 ? "Free" : `৳${pkg.price}`}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">
                        / {pkg.durationDays} days
                      </span>
                    </div>

                    <div className="mt-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold">
                      <HardDrive className="w-3.5 h-3.5" />
                      <span>
                        {pkg.storageLimitMB >= 1000
                          ? `${(pkg.storageLimitMB / 1000).toFixed(0)} GB Storage`
                          : `${pkg.storageLimitMB} MB Storage`}
                      </span>
                    </div>

                    {pkg.description && Array.isArray(pkg.description) && (
                      <ul className="mt-4 space-y-1.5 text-xs text-slate-600">
                        {pkg.description.map((item: string, i: number) => (
                          <li key={i} className="flex items-center gap-1.5">
                            <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Create / Edit Event Package Modal */}
      <Dialog open={pkgModalOpen} onOpenChange={setPkgModalOpen}>
        <DialogContent
          onClose={() => setPkgModalOpen(false)}
          className="max-w-2xl max-h-[85vh] flex flex-col overflow-hidden p-0"
        >
          <DialogHeader className="px-5 pt-4 pb-3 mb-0 border-b border-slate-100 shrink-0">
            <DialogTitle>
              {editingPkg
                ? `Edit Event Package: ${editingPkg.name}`
                : "Create Event Celebration Package"}
            </DialogTitle>
            <DialogDescription>
              Bundle event services, food items, guest tiers, and pricing for an Event
              Type.
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className="flex-1 min-h-0 max-h-[calc(85vh-7.75rem)]">
            <form
              id="admin-event-pkg-form"
              onSubmit={handleSaveEventPkg}
              className="p-4 sm:p-5 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">Package Name *</Label>
                  <Input
                    type="text"
                    value={pkgForm.name}
                    onChange={(e) =>
                      setPkgForm((p) => ({ ...p, name: e.target.value }))
                    }
                    placeholder="e.g. Royal Grand Wedding Gala"
                    required
                    className="h-9 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">Event Type *</Label>
                  <Select
                    value={pkgForm.eventTypeId}
                    onValueChange={(v) =>
                      setPkgForm((p) => ({ ...p, eventTypeId: v }))
                    }
                  >
                    <SelectTrigger className="h-9 text-xs">
                      <SelectValue placeholder="Select Event Type..." />
                    </SelectTrigger>
                    <SelectContent>
                      {eventTypes.map((et) => (
                        <SelectItem key={et.id} value={et.id}>
                          {et.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">Subtitle</Label>
                  <Input
                    type="text"
                    value={pkgForm.subtitle}
                    onChange={(e) =>
                      setPkgForm((p) => ({ ...p, subtitle: e.target.value }))
                    }
                    placeholder="Complete luxury stage, photo & feast"
                    className="h-9 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">Highlight Badge</Label>
                  <Input
                    type="text"
                    value={pkgForm.badge}
                    onChange={(e) =>
                      setPkgForm((p) => ({ ...p, badge: e.target.value }))
                    }
                    placeholder="Most Popular / Best Value"
                    className="h-9 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="space-y-1">
                  <Label className="text-[11px]">Base Price (৳) *</Label>
                  <Input
                    type="number"
                    min="0"
                    value={pkgForm.basePrice}
                    onChange={(e) =>
                      setPkgForm((p) => ({ ...p, basePrice: e.target.value }))
                    }
                    required
                    className="h-8 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px]">Included Guests</Label>
                  <Input
                    type="number"
                    min="0"
                    value={pkgForm.includedGuests}
                    onChange={(e) =>
                      setPkgForm((p) => ({ ...p, includedGuests: e.target.value }))
                    }
                    className="h-8 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px]">Extra Guest (৳)</Label>
                  <Input
                    type="number"
                    min="0"
                    value={pkgForm.pricePerPerson}
                    onChange={(e) =>
                      setPkgForm((p) => ({ ...p, pricePerPerson: e.target.value }))
                    }
                    className="h-8 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px]">Max Guests</Label>
                  <Input
                    type="number"
                    min="1"
                    value={pkgForm.maxGuests}
                    onChange={(e) =>
                      setPkgForm((p) => ({ ...p, maxGuests: e.target.value }))
                    }
                    placeholder="500"
                    className="h-8 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Cover Photo</Label>
                <CloudinaryImageUpload
                  value={pkgForm.coverImage}
                  onChange={(url) =>
                    setPkgForm((p) => ({ ...p, coverImage: url }))
                  }
                />
              </div>

              {/* Live Package Value Estimator */}
              <div className="p-3.5 rounded-2xl bg-[#172554] text-white flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Calculator className="w-4 h-4 text-[#F5B942]" />
                  <div>
                    <span className="text-[10px] text-purple-200 block">
                      Standalone Value ({packageValueEstimate.guests} Guests)
                    </span>
                    <span className="text-sm font-black text-white">
                      ৳{packageValueEstimate.standaloneTotal.toLocaleString()}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-xs">
                  <div>
                    <span className="text-[10px] text-purple-200 block">Food / Plate Sum</span>
                    <span className="font-bold">
                      ৳{packageValueEstimate.foodsPerGuest.toLocaleString()}/guest
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-purple-200 block">Package Price</span>
                    <span className="font-extrabold text-[#F5B942]">
                      ৳{packageValueEstimate.base.toLocaleString()}
                    </span>
                  </div>
                  {packageValueEstimate.savings > 0 && (
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-extrabold">
                      Saves {packageValueEstimate.savingsPct}% (৳
                      {packageValueEstimate.savings.toLocaleString()})
                    </span>
                  )}
                </div>
              </div>

              {/* Bundled Services Selector (Grouped by Service Category) */}
              <div className="space-y-2">
                <Label className="text-xs">
                  Included Services ({pkgForm.includedServiceIds.length} selected)
                </Label>
                <div className="max-h-52 overflow-y-auto p-3 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                  {groupedServices.map((grp) => (
                    <div key={grp.categoryName} className="space-y-1.5">
                      <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                        {grp.categoryName}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {grp.items.map((srv) => {
                          const checked = pkgForm.includedServiceIds.includes(srv.id);
                          return (
                            <button
                              key={srv.id}
                              type="button"
                              onClick={() => toggleServiceId(srv.id)}
                              className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left text-[11px] font-medium border transition ${
                                checked
                                  ? "bg-purple-50 border-[#7C3AED] text-[#7C3AED] font-bold"
                                  : "bg-white border-slate-200/80 text-slate-700 hover:border-slate-300"
                              }`}
                            >
                              <span className="truncate">{srv.name}</span>
                              <span className="text-[10px] font-bold shrink-0 ml-1.5 flex items-center gap-1">
                                ৳{Number(srv.basePrice || 0).toLocaleString()}
                                {checked && <Check className="w-3 h-3" />}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bundled Food Items Selector (Grouped by Food Category) */}
              <div className="space-y-2">
                <Label className="text-xs">
                  Included Catering Dishes ({pkgForm.includedFoodItemIds.length} selected)
                </Label>
                <div className="max-h-52 overflow-y-auto p-3 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                  {groupedFoods.map((grp) => (
                    <div key={grp.categoryName} className="space-y-1.5">
                      <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-700/80">
                        {grp.categoryName}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {grp.items.map((fi) => {
                          const checked = pkgForm.includedFoodItemIds.includes(fi.id);
                          return (
                            <button
                              key={fi.id}
                              type="button"
                              onClick={() => toggleFoodId(fi.id)}
                              className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left text-[11px] font-medium border transition ${
                                checked
                                  ? "bg-amber-50 border-amber-500 text-amber-900 font-bold"
                                  : "bg-white border-slate-200/80 text-slate-700 hover:border-slate-300"
                              }`}
                            >
                              <span className="truncate">{fi.name}</span>
                              <span className="text-[10px] font-bold shrink-0 ml-1.5 flex items-center gap-1">
                                ৳{Number(fi.pricePerPerson || 0).toLocaleString()}/p
                                {checked && <Check className="w-3 h-3" />}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Package Highlights (one per line)</Label>
                <Textarea
                  value={pkgForm.featuresText}
                  onChange={(e) =>
                    setPkgForm((p) => ({ ...p, featuresText: e.target.value }))
                  }
                  rows={3}
                  placeholder="Royal Floral Stage&#10;4K Drone Cinematography&#10;Shahi Kacchi Feast"
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Description</Label>
                <Textarea
                  value={pkgForm.description}
                  onChange={(e) =>
                    setPkgForm((p) => ({ ...p, description: e.target.value }))
                  }
                  rows={2}
                  placeholder="Detailed overview of this celebration package..."
                  className="text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2">
                  <span className="text-xs font-semibold text-[#172554]">
                    Includes AI Photo Portal
                  </span>
                  <Switch
                    checked={pkgForm.includesAiPhotoShare}
                    onCheckedChange={(v) =>
                      setPkgForm((p) => ({ ...p, includesAiPhotoShare: v }))
                    }
                  />
                </div>
                <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2">
                  <span className="text-xs font-semibold text-[#172554]">
                    Featured on Home Page
                  </span>
                  <Switch
                    checked={pkgForm.isFeatured}
                    onCheckedChange={(v) =>
                      setPkgForm((p) => ({ ...p, isFeatured: v }))
                    }
                  />
                </div>
              </div>
            </form>
          </ScrollArea>

          <DialogFooter className="mt-0 px-5 py-3 bg-slate-50/70 shrink-0">
            <button
              type="button"
              onClick={() => setPkgModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
            >
              Cancel
            </button>
            <button
              form="admin-event-pkg-form"
              type="submit"
              disabled={isCreatingEventPkg || isUpdatingEventPkg}
              className="px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold shadow-sm disabled:opacity-50"
            >
              {isCreatingEventPkg || isUpdatingEventPkg
                ? "Saving..."
                : editingPkg
                ? "Update Package"
                : "Create Package"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Storage Plan Modal */}
      <Dialog open={storageModalOpen} onOpenChange={setStorageModalOpen}>
        <DialogContent onClose={() => setStorageModalOpen(false)} className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create Storage Plan</DialogTitle>
            <DialogDescription>
              Define photo upload capacity and duration for AI face-matching pools.
            </DialogDescription>
          </DialogHeader>

          <form
            id="admin-storage-form"
            onSubmit={handleCreateStoragePlan}
            className="space-y-3"
          >
            <div className="space-y-1">
              <Label className="text-xs">Plan Name *</Label>
              <Input
                type="text"
                value={storageName}
                onChange={(e) => setStorageName(e.target.value)}
                placeholder="e.g. Royal Wedding 25GB"
                required
                className="h-9 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Capacity (MB) *</Label>
                <Input
                  type="number"
                  min="10"
                  value={storageLimitMB}
                  onChange={(e) => setStorageLimitMB(e.target.value)}
                  placeholder="5000"
                  required
                  className="h-9 text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Price (৳) *</Label>
                <Input
                  type="number"
                  min="0"
                  value={storagePrice}
                  onChange={(e) => setStoragePrice(e.target.value)}
                  placeholder="1500"
                  required
                  className="h-9 text-xs"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Validity (Days)</Label>
              <Input
                type="number"
                min="1"
                value={durationDays}
                onChange={(e) => setDurationDays(e.target.value)}
                className="h-9 text-xs"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Features (One per line)</Label>
              <Textarea
                value={storageDesc}
                onChange={(e) => setStorageDesc(e.target.value)}
                rows={3}
                className="text-xs"
              />
            </div>
          </form>

          <DialogFooter>
            <button
              type="button"
              onClick={() => setStorageModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="admin-storage-form"
              disabled={isCreatingStorage}
              className="px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold"
            >
              {isCreatingStorage ? "Saving..." : "Create Plan"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={Boolean(deleteEventPkgTarget)}
        onOpenChange={(open) => !open && setDeleteEventPkgTarget(null)}
        title="Delete Event Package?"
        description={`Are you sure you want to delete "${deleteEventPkgTarget?.name || ""}"?`}
        isLoading={isDeletingEventPkg}
        onConfirm={confirmDeleteEventPkg}
      />

      <DeleteConfirmDialog
        open={Boolean(deleteStorageId)}
        onOpenChange={(open) => !open && setDeleteStorageId(null)}
        title="Delete Storage Plan?"
        description="Are you sure you want to delete this storage plan?"
        isLoading={isDeletingStorage}
        onConfirm={confirmDeleteStorage}
      />
    </div>
  );
}
