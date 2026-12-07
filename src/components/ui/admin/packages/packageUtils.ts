import { EventPackageItem } from "@/redux/features/eventPackage/eventPackageApi";
import { ServiceItem } from "@/redux/features/serviceCatalog/serviceCatalogApi";
import { FoodItem } from "@/redux/features/food/foodApi";

export type PackageTab = "EVENT_PACKAGES" | "STORAGE_PLANS";

export interface EventPackageFormState {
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

export const INITIAL_PKG_FORM: EventPackageFormState = {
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

export function eventPackageToFormState(
  pkg: EventPackageItem,
  duplicate = false
): EventPackageFormState {
  return {
    name: duplicate ? `${pkg.name} (Copy)` : pkg.name || "",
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
    isActive: duplicate ? true : Boolean(pkg.isActive),
  };
}

export function buildEventPackagePayload(pkgForm: EventPackageFormState) {
  return {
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
    maxGuests: pkgForm.maxGuests.trim() ? parseInt(pkgForm.maxGuests, 10) : null,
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
}

export function groupCatalogByCategory<
  T extends { category?: { name?: string } | null },
>(items: T[], fallbackName: string): Array<{ categoryName: string; items: T[] }> {
  const map = new Map<string, { categoryName: string; items: T[] }>();
  for (const item of items) {
    const catName = item.category?.name || fallbackName;
    if (!map.has(catName)) map.set(catName, { categoryName: catName, items: [] });
    map.get(catName)!.items.push(item);
  }
  return Array.from(map.values());
}

export interface PackageValueEstimate {
  guests: number;
  base: number;
  standaloneTotal: number;
  savings: number;
  savingsPct: number;
  foodsPerGuest: number;
}

export function estimatePackageValue(
  pkgForm: EventPackageFormState,
  services: ServiceItem[],
  foodItems: FoodItem[]
): PackageValueEstimate {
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
}
