/**
 * Server-side data access client for Eventora AI Assistant tools.
 * Fetches live, sanitized public catalog & availability data from the Eventora backend API
 * with a short in-memory TTL cache to keep multi-step tool calls fast and resilient.
 */

const BACKEND_API_BASE = (
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000/api"
).replace(/\/+$/, "");

const CACHE_TTL_MS = 30_000;
const FETCH_TIMEOUT_MS = 8_000;

interface CacheEntry<T> {
  expiresAt: number;
  data: T;
}

const cache = new Map<string, CacheEntry<unknown>>();

export async function fetchBackendJson<T>(path: string, useCache = true): Promise<T> {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${BACKEND_API_BASE}${normalizedPath}`;
  const now = Date.now();

  if (useCache) {
    const cached = cache.get(url);
    if (cached && cached.expiresAt > now) {
      return cached.data as T;
    }
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Backend responded with HTTP ${response.status} for ${normalizedPath}`);
    }

    const json = (await response.json()) as { success?: boolean; data?: T };
    const data = (json?.data !== undefined ? json.data : json) as T;

    if (useCache) {
      cache.set(url, { expiresAt: now + CACHE_TTL_MS, data });
    }

    return data;
  } finally {
    clearTimeout(timeout);
  }
}

export interface SanitizedEventType {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  minGuests: number;
  maxGuests: number | null;
  defaultGuests: number | null;
  url: string;
}

export interface SanitizedServiceTier {
  id: string;
  name: string;
  pricingModel: string;
  price: number;
  description: string | null;
  features: string[];
}

export interface SanitizedService {
  id: string;
  name: string;
  slug: string;
  categoryName: string;
  categorySlug: string;
  pricingModel: string;
  basePrice: number;
  unitLabel: string | null;
  description: string | null;
  aiPhotoShareMode: string;
  tiers: SanitizedServiceTier[];
  url: string;
}

export interface SanitizedEventPackage {
  id: string;
  name: string;
  slug: string;
  subtitle: string | null;
  badge: string | null;
  eventTypeName: string;
  eventTypeSlug: string;
  basePrice: number;
  includedGuests: number;
  pricePerPerson: number;
  minGuests: number;
  maxGuests: number | null;
  features: string[];
  servicesCount: number;
  dishesCount: number;
  includesAiPhotoShare: boolean;
  url: string;
}

export interface SanitizedFoodItem {
  id: string;
  name: string;
  slug: string;
  categoryName: string;
  categorySlug: string;
  pricePerPerson: number;
  dietaryLabels: string[];
  description: string | null;
}

export async function getSanitizedEventTypes(): Promise<SanitizedEventType[]> {
  const raw = await fetchBackendJson<any[]>("/event-types");
  return (Array.isArray(raw) ? raw : [])
    .filter((et) => et?.isActive !== false)
    .map((et) => ({
      id: String(et.id),
      name: String(et.name),
      slug: String(et.slug),
      description: et.description ? String(et.description) : null,
      minGuests: Number(et.minGuests ?? 1),
      maxGuests: et.maxGuests != null ? Number(et.maxGuests) : null,
      defaultGuests: et.defaultGuests != null ? Number(et.defaultGuests) : null,
      url: `/events/${et.slug}`,
    }));
}

export async function getSanitizedServices(): Promise<SanitizedService[]> {
  const raw = await fetchBackendJson<any[]>("/services");
  return (Array.isArray(raw) ? raw : [])
    .filter((s) => s?.isActive !== false)
    .map((s) => ({
      id: String(s.id),
      name: String(s.name),
      slug: String(s.slug),
      categoryName: String(s.category?.name || "Curated Services"),
      categorySlug: String(s.category?.slug || "general"),
      pricingModel: String(s.pricingModel || "FIXED"),
      basePrice: Number(s.basePrice || 0),
      unitLabel: s.unitLabel ? String(s.unitLabel) : null,
      description: s.description ? String(s.description) : null,
      aiPhotoShareMode: String(s.aiPhotoShareMode || "NONE"),
      tiers: (Array.isArray(s.packages) ? s.packages : [])
        .filter((p: any) => p?.isActive !== false)
        .map((p: any) => ({
          id: String(p.id),
          name: String(p.name),
          pricingModel: String(p.pricingModel || s.pricingModel || "FIXED"),
          price: Number(p.price || 0),
          description: p.description ? String(p.description) : null,
          features: Array.isArray(p.features) ? p.features.map(String) : [],
        }))
        .sort((a: SanitizedServiceTier, b: SanitizedServiceTier) => a.price - b.price),
      url: `/services?cat=${encodeURIComponent(s.category?.slug || "all")}`,
    }));
}

export async function getSanitizedEventPackages(): Promise<SanitizedEventPackage[]> {
  const raw = await fetchBackendJson<any[]>("/event-packages");
  return (Array.isArray(raw) ? raw : [])
    .filter((p) => p?.isActive !== false)
    .map((p) => ({
      id: String(p.id),
      name: String(p.name),
      slug: String(p.slug),
      subtitle: p.subtitle ? String(p.subtitle) : null,
      badge: p.badge ? String(p.badge) : null,
      eventTypeName: String(p.eventType?.name || "Event"),
      eventTypeSlug: String(p.eventType?.slug || "all"),
      basePrice: Number(p.basePrice || 0),
      includedGuests: Number(p.includedGuests || 100),
      pricePerPerson: Number(p.pricePerPerson || 0),
      minGuests: Number(p.minGuests || 20),
      maxGuests: p.maxGuests != null ? Number(p.maxGuests) : null,
      features: Array.isArray(p.features) ? p.features.map(String) : [],
      servicesCount: Array.isArray(p.includedServiceIds) ? p.includedServiceIds.length : 0,
      dishesCount: Array.isArray(p.includedFoodItemIds) ? p.includedFoodItemIds.length : 0,
      includesAiPhotoShare: Boolean(p.includesAiPhotoShare),
      url: `/events/${p.eventType?.slug || ""}`,
    }));
}

export async function getSanitizedFoodItems(): Promise<SanitizedFoodItem[]> {
  const raw = await fetchBackendJson<any[]>("/food/items");
  return (Array.isArray(raw) ? raw : [])
    .filter((f) => f?.isActive !== false)
    .map((f) => ({
      id: String(f.id),
      name: String(f.name),
      slug: String(f.slug),
      categoryName: String(f.category?.name || "Catering"),
      categorySlug: String(f.category?.slug || "general"),
      pricePerPerson: Number(f.pricePerPerson || 0),
      dietaryLabels: Array.isArray(f.dietaryLabels) ? f.dietaryLabels.map(String) : [],
      description: f.description ? String(f.description) : null,
    }));
}

export async function getSanitizedPlatformSettings() {
  const raw = await fetchBackendJson<any>("/settings");
  return {
    maxEventsPerDay: Number(raw?.maxEventsPerDay ?? 1),
    allowSameDateRequests: Boolean(raw?.allowSameDateRequests ?? true),
    serviceCities: Array.isArray(raw?.serviceCities) ? raw.serviceCities.map(String) : [],
  };
}

export async function getSanitizedDateAvailability() {
  const raw = await fetchBackendJson<any>("/events/availability", false);
  return {
    maxEventsPerDay: Number(raw?.settings?.maxEventsPerDay ?? 1),
    allowSameDateRequests: Boolean(raw?.settings?.allowSameDateRequests ?? true),
    dates: (raw?.dates && typeof raw.dates === "object" ? raw.dates : {}) as Record<
      string,
      { total: number; confirmed: number; pending: number; isFull: boolean }
    >,
  };
}
