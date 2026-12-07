"use client";

import React, { useEffect, useState } from "react";
import { Pencil, Sparkles, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  useCreateServicePackageMutation,
  useUpdateServicePackageMutation,
  ServiceItem,
  ServicePackageItem,
} from "@/redux/features/serviceCatalog/serviceCatalogApi";
import ServiceTierForm from "./ServiceTierForm";
import {
  PricingModel,
  buildDefaultServiceTiers,
  toFloatOrNull,
} from "./serviceUtils";

interface ServiceTiersEditorSheetProps {
  service: ServiceItem | null;
  onClose: () => void;
  onDeletePkg: (target: { id: string; name: string }) => void;
  onRefetch: () => void;
}

export default function ServiceTiersEditorSheet({
  service,
  onClose,
  onDeletePkg,
  onRefetch,
}: ServiceTiersEditorSheetProps) {
  const [createServicePackage, { isLoading: isCreatingPkg }] =
    useCreateServicePackageMutation();
  const [updateServicePackage, { isLoading: isUpdatingPkg }] =
    useUpdateServicePackageMutation();

  const [editingPkg, setEditingPkg] = useState<ServicePackageItem | null>(null);
  const [pkgName, setPkgName] = useState("");
  const [pkgPricingModel, setPkgPricingModel] = useState<PricingModel>("FIXED");
  const [pkgPrice, setPkgPrice] = useState("");
  const [pkgDescription, setPkgDescription] = useState("");
  const [pkgFeaturesText, setPkgFeaturesText] = useState("");
  const [isGeneratingTiers, setIsGeneratingTiers] = useState(false);

  const resetPkgForm = (defaultModel?: PricingModel) => {
    setEditingPkg(null);
    setPkgName("");
    setPkgPricingModel(defaultModel || service?.pricingModel || "FIXED");
    setPkgPrice("");
    setPkgDescription("");
    setPkgFeaturesText("");
  };

  useEffect(() => {
    if (service) {
      resetPkgForm(service.pricingModel);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [service?.id]);

  const openEditPkgForm = (pkg: ServicePackageItem) => {
    setEditingPkg(pkg);
    setPkgName(pkg.name || "");
    setPkgPricingModel(pkg.pricingModel || "FIXED");
    setPkgPrice(
      pkg.price !== null && pkg.price !== undefined ? String(pkg.price) : ""
    );
    setPkgDescription(pkg.description || "");
    setPkgFeaturesText(Array.isArray(pkg.features) ? pkg.features.join("\n") : "");
  };

  const handleGenerateThreeTiers = async () => {
    if (!service) return;
    setIsGeneratingTiers(true);
    try {
      for (const tier of buildDefaultServiceTiers(service)) {
        await createServicePackage({
          serviceId: service.id,
          ...tier,
        }).unwrap();
      }
      toast.success("Generated 3 default tiers (Starter / Premium / Royal)!");
      onRefetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to generate tiers");
    } finally {
      setIsGeneratingTiers(false);
    }
  };

  const handleSaveServicePackage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!service) return;
    if (!pkgName.trim()) {
      toast.error("Package name is required.");
      return;
    }
    const features = pkgFeaturesText
      .split(/[\n,]+/)
      .map((f) => f.trim())
      .filter(Boolean);

    const payload = {
      name: pkgName.trim(),
      description: pkgDescription.trim() || undefined,
      pricingModel: pkgPricingModel,
      price: toFloatOrNull(pkgPrice),
      features,
    };

    try {
      if (editingPkg) {
        await updateServicePackage({ id: editingPkg.id, ...payload }).unwrap();
        toast.success("Service tier updated!");
      } else {
        await createServicePackage({
          serviceId: service.id,
          ...payload,
        }).unwrap();
        toast.success("Service tier added!");
      }
      resetPkgForm();
      onRefetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to save package");
    }
  };

  const handleClose = () => {
    resetPkgForm();
    onClose();
  };

  return (
    <Dialog
      open={Boolean(service)}
      onOpenChange={(open) => {
        if (!open) handleClose();
      }}
    >
      <DialogContent
        onClose={handleClose}
        className="max-w-2xl max-h-[85vh] flex flex-col overflow-hidden p-0"
      >
        <DialogHeader className="px-5 pt-4 pb-3 mb-0 border-b border-slate-100 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2 pr-6">
            <div>
              <DialogTitle>Price Tiers — {service?.name}</DialogTitle>
              <DialogDescription>
                Create, edit, or auto-generate tiered price options (Starter,
                Premium, Royal) for this service.
              </DialogDescription>
            </div>
            {(!service?.packages || service.packages.length === 0) && (
              <button
                type="button"
                disabled={isGeneratingTiers}
                onClick={handleGenerateThreeTiers}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-[11px] font-extrabold transition shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {isGeneratingTiers
                    ? "Generating..."
                    : "Generate 3 Default Tiers"}
                </span>
              </button>
            )}
          </div>
        </DialogHeader>

        <ScrollArea className="flex-1 min-h-0 max-h-[calc(85vh-5rem)]">
          <div className="p-4 sm:p-5 space-y-4">
            {/* Existing packages list */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Existing Price Tiers ({service?.packages?.length || 0})
                </p>
                {service?.packages && service.packages.length > 0 && (
                  <button
                    type="button"
                    disabled={isGeneratingTiers}
                    onClick={handleGenerateThreeTiers}
                    className="text-[10px] font-bold text-[#7C3AED] hover:underline"
                  >
                    + Auto-Add 3 Tiers (Starter/Premium/Royal)
                  </button>
                )}
              </div>

              {!service?.packages || service.packages.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-400">
                  No price tiers added to this service yet. Click &ldquo;Generate 3
                  Default Tiers&rdquo; or add one below.
                </div>
              ) : (
                <div className="space-y-2">
                  {service.packages.map((pkg: ServicePackageItem) => (
                    <div
                      key={pkg.id}
                      className={`flex items-start justify-between gap-3 rounded-xl border p-3 transition ${
                        editingPkg?.id === pkg.id
                          ? "border-[#7C3AED] bg-purple-50/50"
                          : "border-slate-200 bg-slate-50/50"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-[#172554]">
                            {pkg.name}
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-violet-50 text-violet-700">
                            {pkg.pricingModel}
                          </span>
                        </div>
                        <p className="text-xs font-extrabold text-[#7C3AED] mt-0.5">
                          {pkg.price !== null && pkg.price !== undefined
                            ? `৳${Number(pkg.price).toLocaleString()}`
                            : "Custom Quote"}
                        </p>
                        {pkg.description && (
                          <p className="text-[11px] text-slate-500 mt-1">
                            {pkg.description}
                          </p>
                        )}
                        {pkg.features?.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {pkg.features.map((f, idx) => (
                              <span
                                key={idx}
                                className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-[10px] text-slate-600"
                              >
                                {f}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditPkgForm(pkg)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-[#7C3AED] hover:bg-violet-50 transition"
                          title="Edit tier"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onDeletePkg({ id: pkg.id, name: pkg.name })
                          }
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                          title="Delete tier"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <ServiceTierForm
              editingPkg={editingPkg}
              pkgName={pkgName}
              pkgPricingModel={pkgPricingModel}
              pkgPrice={pkgPrice}
              pkgDescription={pkgDescription}
              pkgFeaturesText={pkgFeaturesText}
              isSaving={isCreatingPkg || isUpdatingPkg}
              onNameChange={setPkgName}
              onPricingModelChange={setPkgPricingModel}
              onPriceChange={setPkgPrice}
              onDescriptionChange={setPkgDescription}
              onFeaturesTextChange={setPkgFeaturesText}
              onCancelEdit={() => resetPkgForm()}
              onSubmit={handleSaveServicePackage}
            />
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
