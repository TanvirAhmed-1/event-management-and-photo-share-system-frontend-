import { EventType } from "@/redux/features/eventType/eventTypeApi";

export const EVENT_TYPE_PRESETS = [
  {
    label: "Wedding",
    url: "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=600&auto=format&fit=crop",
  },
  {
    label: "Birthday",
    url: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?q=80&w=600&auto=format&fit=crop",
  },
  {
    label: "Corporate",
    url: "https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=600&auto=format&fit=crop",
  },
];

export interface EventTypeFormState {
  name: string;
  slug: string;
  imageUrl: string;
  description: string;
  minGuests: string;
  maxGuests: string;
  defaultGuests: string;
  displayOrder: string;
  allowServiceSelection: boolean;
  allowFoodSelection: boolean;
  isActive: boolean;
}

export const INITIAL_EVENT_TYPE_FORM: EventTypeFormState = {
  name: "",
  slug: "",
  imageUrl: "",
  description: "",
  minGuests: "1",
  maxGuests: "",
  defaultGuests: "",
  displayOrder: "0",
  allowServiceSelection: true,
  allowFoodSelection: true,
  isActive: true,
};

export const toIntOrNull = (val: string): number | null => {
  const trimmed = val.trim();
  if (!trimmed) return null;
  const parsed = parseInt(trimmed, 10);
  return Number.isNaN(parsed) ? null : parsed;
};

export function eventTypeToFormState(et: EventType): EventTypeFormState {
  return {
    name: et.name || "",
    slug: et.slug || "",
    imageUrl: et.imageUrl || et.coverImage || "",
    description: et.description || "",
    minGuests: et.minGuests !== undefined ? String(et.minGuests) : "1",
    maxGuests:
      et.maxGuests !== null && et.maxGuests !== undefined ? String(et.maxGuests) : "",
    defaultGuests:
      et.defaultGuests !== null && et.defaultGuests !== undefined
        ? String(et.defaultGuests)
        : "",
    displayOrder: et.displayOrder !== undefined ? String(et.displayOrder) : "0",
    allowServiceSelection: et.allowServiceSelection ?? true,
    allowFoodSelection: et.allowFoodSelection ?? true,
    isActive: Boolean(et.isActive),
  };
}

export function groupItemsByCategory<
  T extends { category?: { name?: string | null } | null }
>(items: T[], fallbackCategory: string): { categoryName: string; items: T[] }[] {
  const map = new Map<string, { categoryName: string; items: T[] }>();
  for (const item of items) {
    const cat = item.category?.name || fallbackCategory;
    if (!map.has(cat)) map.set(cat, { categoryName: cat, items: [] });
    map.get(cat)!.items.push(item);
  }
  return Array.from(map.values());
}
