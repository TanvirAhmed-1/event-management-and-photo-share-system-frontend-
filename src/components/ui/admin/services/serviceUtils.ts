import { ServiceItem } from "@/redux/features/serviceCatalog/serviceCatalogApi";

export type PricingModel = ServiceItem["pricingModel"];
export type AiPhotoMode = NonNullable<ServiceItem["aiPhotoShareMode"]>;
export type ServiceStatusFilter = "ALL" | "ACTIVE" | "INACTIVE";

export const SERVICE_PRESETS = [
  {
    label: "Photography",
    url: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=600&auto=format&fit=crop",
  },
  {
    label: "Decoration",
    url: "https://images.unsplash.com/photo-1478146896981-b80fe463b330?q=80&w=600&auto=format&fit=crop",
  },
  {
    label: "Venue",
    url: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?q=80&w=600&auto=format&fit=crop",
  },
];

export const PRICING_MODELS: PricingModel[] = [
  "FIXED",
  "PER_PERSON",
  "PER_HOUR",
  "PER_DAY",
  "PER_UNIT",
  "CUSTOM_QUOTATION",
];

export const AI_MODES: AiPhotoMode[] = ["NONE", "INCLUDED", "ADDON"];

export interface ServiceFormState {
  name: string;
  slug: string;
  categoryId: string;
  description: string;
  images: string[];
  pricingModel: PricingModel;
  basePrice: string;
  unitLabel: string;
  minQuantity: string;
  maxQuantity: string;
  minHours: string;
  maxHours: string;
  minDays: string;
  maxDays: string;
  isVendorBased: boolean;
  aiPhotoShareMode: AiPhotoMode;
  aiAddonPrice: string;
  defaultStoragePlanId: string;
  dailyStock: string;
  isActive: boolean;
}

export const INITIAL_SERVICE_FORM: ServiceFormState = {
  name: "",
  slug: "",
  categoryId: "",
  description: "",
  images: [],
  pricingModel: "FIXED",
  basePrice: "",
  unitLabel: "",
  minQuantity: "1",
  maxQuantity: "",
  minHours: "",
  maxHours: "",
  minDays: "",
  maxDays: "",
  isVendorBased: false,
  aiPhotoShareMode: "NONE",
  aiAddonPrice: "",
  defaultStoragePlanId: "",
  dailyStock: "3",
  isActive: true,
};

export const toIntOrNull = (val: string): number | null => {
  const trimmed = val.trim();
  if (!trimmed) return null;
  const parsed = parseInt(trimmed, 10);
  return Number.isNaN(parsed) ? null : parsed;
};

export const toFloatOrNull = (val: string): number | null => {
  const trimmed = val.trim();
  if (!trimmed) return null;
  const parsed = parseFloat(trimmed);
  return Number.isNaN(parsed) ? null : parsed;
};

export function serviceToFormState(s: ServiceItem): ServiceFormState {
  return {
    name: s.name || "",
    slug: s.slug || "",
    categoryId: s.categoryId || "",
    description: s.description || "",
    images: Array.isArray(s.images) ? s.images : [],
    pricingModel: s.pricingModel || "FIXED",
    basePrice:
      s.basePrice !== null && s.basePrice !== undefined ? String(s.basePrice) : "",
    unitLabel: s.unitLabel || "",
    minQuantity:
      s.minQuantity !== null && s.minQuantity !== undefined
        ? String(s.minQuantity)
        : "1",
    maxQuantity:
      s.maxQuantity !== null && s.maxQuantity !== undefined
        ? String(s.maxQuantity)
        : "",
    minHours:
      s.minHours !== null && s.minHours !== undefined ? String(s.minHours) : "",
    maxHours:
      s.maxHours !== null && s.maxHours !== undefined ? String(s.maxHours) : "",
    minDays: s.minDays !== null && s.minDays !== undefined ? String(s.minDays) : "",
    maxDays: s.maxDays !== null && s.maxDays !== undefined ? String(s.maxDays) : "",
    isVendorBased: Boolean(s.isVendorBased),
    aiPhotoShareMode: s.aiPhotoShareMode || "NONE",
    aiAddonPrice:
      s.aiAddonPrice !== null && s.aiAddonPrice !== undefined
        ? String(s.aiAddonPrice)
        : "",
    defaultStoragePlanId: s.defaultStoragePlanId || "",
    dailyStock:
      s.dailyStock !== null && s.dailyStock !== undefined ? String(s.dailyStock) : "3",
    isActive: Boolean(s.isActive),
  };
}

export function buildServicePayload(form: ServiceFormState): Record<string, any> {
  return {
    name: form.name.trim(),
    slug:
      form.slug.trim() ||
      form.name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, ""),
    categoryId: form.categoryId || null,
    description: form.description.trim() || undefined,
    images: form.images.filter(Boolean),
    pricingModel: form.pricingModel,
    basePrice: toFloatOrNull(form.basePrice),
    unitLabel: form.unitLabel.trim() || null,
    minQuantity: toIntOrNull(form.minQuantity) ?? 1,
    maxQuantity: toIntOrNull(form.maxQuantity),
    minHours: toIntOrNull(form.minHours),
    maxHours: toIntOrNull(form.maxHours),
    minDays: toIntOrNull(form.minDays),
    maxDays: toIntOrNull(form.maxDays),
    isVendorBased: form.isVendorBased,
    aiPhotoShareMode: form.aiPhotoShareMode,
    aiAddonPrice:
      form.aiPhotoShareMode === "ADDON" ? toFloatOrNull(form.aiAddonPrice) : null,
    defaultStoragePlanId: form.defaultStoragePlanId || null,
    dailyStock: toIntOrNull(form.dailyStock) ?? 3,
  };
}

export function buildDefaultServiceTiers(service: ServiceItem) {
  const base = Number(service.basePrice || 5000);
  const model = service.pricingModel || "FIXED";
  return [
    {
      name: `Starter ${service.name}`,
      pricingModel: model,
      price: Math.round(base),
      description: `Essential entry tier for ${service.name}.`,
      features: ["Verified Team Setup", "Standard Equipment", "On-Time Delivery"],
    },
    {
      name: `Premium ${service.name}`,
      pricingModel: model,
      price: Math.round(base * 1.65),
      description:
        "Upgraded mid-tier setup with extended deliverables and senior team.",
      features: [
        "Senior Specialist Team",
        "Upgraded Equipment Rig",
        "Extended Coverage",
        "Priority Support",
      ],
    },
    {
      name: `Royal Signature ${service.name}`,
      pricingModel: model,
      price: Math.round(base * 2.5),
      description:
        "Flagship luxury tier with VIP finish and full concierge support.",
      features: [
        "Flagship Production Crew",
        "Luxury Finish & Props",
        "VIP Concierge",
        "Instant AI Integration",
      ],
    },
  ];
}
