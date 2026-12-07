import { FoodItem } from "@/redux/features/food/foodApi";

export const FOOD_PRESETS = [
  {
    label: "Kacchi Biryani",
    url: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=600&auto=format&fit=crop",
  },
  {
    label: "Meat & Roast",
    url: "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=600&auto=format&fit=crop",
  },
  {
    label: "Desserts",
    url: "https://images.unsplash.com/photo-1551024601-bec78aea704b?q=80&w=600&auto=format&fit=crop",
  },
];

export const PRESET_DIETARY_LABELS = [
  "HALAL",
  "NON_VEG",
  "VEG",
  "SPICY",
  "CHEF_SPECIAL",
  "GLUTEN_FREE",
];

export type FoodStatusFilter = "ALL" | "ACTIVE" | "INACTIVE";

export interface FoodFormState {
  name: string;
  slug: string;
  categoryId: string;
  description: string;
  images: string[];
  pricePerPerson: string;
  dietaryLabels: string[];
  customDietary: string;
  minOrderQuantity: string;
  maxOrderQuantity: string;
  allowQuantityOverride: boolean;
  isActive: boolean;
}

export const INITIAL_FOOD_FORM: FoodFormState = {
  name: "",
  slug: "",
  categoryId: "",
  description: "",
  images: [],
  pricePerPerson: "",
  dietaryLabels: ["HALAL"],
  customDietary: "",
  minOrderQuantity: "1",
  maxOrderQuantity: "",
  allowQuantityOverride: false,
  isActive: true,
};

export const toIntOrNull = (val: string): number | null => {
  const trimmed = val.trim();
  if (!trimmed) return null;
  const parsed = parseInt(trimmed, 10);
  return Number.isNaN(parsed) ? null : parsed;
};

export function foodItemToFormState(f: FoodItem): FoodFormState {
  const existingLabels = Array.isArray(f.dietaryLabels) ? f.dietaryLabels : [];
  const customExtras = existingLabels.filter(
    (lbl) => !PRESET_DIETARY_LABELS.includes(lbl)
  );
  return {
    name: f.name || "",
    slug: f.slug || "",
    categoryId: f.categoryId || "",
    description: f.description || "",
    images: Array.isArray(f.images) ? f.images : [],
    pricePerPerson:
      f.pricePerPerson !== null && f.pricePerPerson !== undefined
        ? String(f.pricePerPerson)
        : "",
    dietaryLabels: existingLabels.filter((lbl) =>
      PRESET_DIETARY_LABELS.includes(lbl)
    ),
    customDietary: customExtras.join(", "),
    minOrderQuantity:
      f.minOrderQuantity !== undefined ? String(f.minOrderQuantity) : "1",
    maxOrderQuantity:
      f.maxOrderQuantity !== null && f.maxOrderQuantity !== undefined
        ? String(f.maxOrderQuantity)
        : "",
    allowQuantityOverride: Boolean(f.allowQuantityOverride),
    isActive: Boolean(f.isActive),
  };
}

export function buildFoodPayload(form: FoodFormState): Record<string, any> {
  const customTags = form.customDietary
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const mergedDietary = Array.from(
    new Set([...form.dietaryLabels, ...customTags])
  );

  return {
    name: form.name.trim(),
    slug:
      form.slug.trim() ||
      form.name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, ""),
    categoryId: form.categoryId,
    description: form.description.trim() || undefined,
    images: form.images.filter(Boolean),
    pricePerPerson: parseFloat(form.pricePerPerson),
    dietaryLabels: mergedDietary,
    minOrderQuantity: toIntOrNull(form.minOrderQuantity) ?? 1,
    maxOrderQuantity: toIntOrNull(form.maxOrderQuantity),
    allowQuantityOverride: form.allowQuantityOverride,
  };
}
