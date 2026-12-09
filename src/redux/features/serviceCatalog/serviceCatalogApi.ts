import { baseApi } from "../../api/baseApi";

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  icon?: string;
  displayOrder?: number;
  order?: number;
  isActive?: boolean;
  services?: ServiceItem[];
}

export interface ServicePackageItem {
  id: string;
  serviceId: string;
  vendorId?: string | null;
  name: string;
  description?: string | null;
  pricingModel: "FIXED" | "PER_PERSON" | "PER_HOUR" | "PER_DAY" | "PER_UNIT" | "CUSTOM_QUOTATION";
  price?: number | null;
  features: string[];
  isActive: boolean;
}

export interface ServiceItem {
  id: string;
  categoryId?: string | null;
  category?: ServiceCategory | null;
  name: string;
  slug: string;
  description?: string | null;
  pricingModel: "FIXED" | "PER_PERSON" | "PER_HOUR" | "PER_DAY" | "PER_UNIT" | "CUSTOM_QUOTATION";
  basePrice?: number | null;
  unitLabel?: string | null;
  minQuantity?: number;
  maxQuantity?: number | null;
  minHours?: number | null;
  maxHours?: number | null;
  minDays?: number | null;
  maxDays?: number | null;
  minGuests?: number;
  maxGuests?: number;
  isVendorBased?: boolean;
  isActive: boolean;
  coverImage?: string;
  images?: string[];
  aiPhotoShareMode?: "NONE" | "INCLUDED" | "ADDON";
  aiAddonPrice?: number | null;
  defaultStoragePlanId?: string | null;
  dailyStock?: number;
  packages?: ServicePackageItem[];
  _count?: { eventTypes?: number };
}

export interface ServiceStockBookingRef {
  selectionId: string;
  quantity: number;
  eventId: string;
  eventNo: string | null;
  eventTitle: string;
  eventDate: string;
  eventTime: string | null;
  venue: string | null;
  eventStatus: string;
  clientName: string;
  clientPhone: string;
}

export interface ServiceStockOverviewItem {
  serviceId: string;
  serviceName: string;
  slug: string;
  categoryName: string;
  isActive: boolean;
  pricingModel: string;
  basePrice: number;
  defaultDailyStock: number;
  effectiveStock: number;
  bookedQty: number;
  remainingStock: number;
  isDateOverridden: boolean;
  overrideNote: string | null;
  isSoldOut: boolean;
  isLowStock: boolean;
  bookings: ServiceStockBookingRef[];
}

export interface UpcomingServiceBookingRow {
  selectionId: string;
  date: string;
  serviceId: string;
  serviceName: string;
  categoryName: string;
  quantity: number;
  totalUsedOnDay: number;
  stockLimitOnDay: number;
  eventId: string;
  eventNo: string | null;
  eventTitle: string;
  eventTime: string | null;
  venue: string | null;
  eventStatus: string;
  clientName: string;
  clientPhone: string;
}

export interface ServiceStockOverviewResponse {
  date: string;
  isDateBlocked: boolean;
  blockReason: string | null;
  summary: {
    totalServices: number;
    totalDailyCapacity: number;
    totalBookedOnDate: number;
    totalRemainingOnDate: number;
    soldOutCount: number;
    lowStockCount: number;
    upcomingBookingsCount: number;
  };
  items: ServiceStockOverviewItem[];
  upcomingBookings: UpcomingServiceBookingRow[];
}

const serviceCatalogApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllCategories: builder.query<
      { success: boolean; data: ServiceCategory[] },
      { includeInactive?: boolean } | void
    >({
      query: (params) => ({
        url: params?.includeInactive
          ? "/services/categories?includeInactive=true"
          : "/services/categories",
        method: "GET",
      }),
      providesTags: ["service"],
    }),
    createCategory: builder.mutation({
      query: (body) => ({
        url: "/services/categories",
        method: "POST",
        body,
      }),
      invalidatesTags: ["service", "eventType", "eventPackage"],
    }),
    getAllServices: builder.query<
      { success: boolean; data: ServiceItem[] },
      { includeInactive?: boolean } | void
    >({
      query: (params) => ({
        url: params?.includeInactive
          ? "/services?includeInactive=true"
          : "/services",
        method: "GET",
      }),
      providesTags: ["service"],
    }),
    getServicesByEventType: builder.query<{ success: boolean; data: any[] }, string>({
      query: (eventTypeId) => ({
        url: `/services/assignments/${eventTypeId}`,
        method: "GET",
      }),
      providesTags: ["service"],
    }),
    assignServicesToEventType: builder.mutation<
      { success: boolean; data: any[] },
      { eventTypeId: string; services: Array<{ serviceId: string; isActive?: boolean; displayOrder?: number }> }
    >({
      query: ({ eventTypeId, services }) => ({
        url: `/services/assignments/${eventTypeId}`,
        method: "PUT",
        body: { services },
      }),
      invalidatesTags: ["service", "eventType"],
    }),
    createService: builder.mutation({
      query: (body) => ({
        url: "/services",
        method: "POST",
        body,
      }),
      invalidatesTags: ["service", "eventType", "eventPackage"],
    }),
    updateService: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/services/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["service", "eventType", "eventPackage"],
    }),
    deleteService: builder.mutation({
      query: (id) => ({
        url: `/services/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["service", "eventType", "eventPackage"],
    }),
    toggleActiveService: builder.mutation({
      query: (id) => ({
        url: `/services/${id}/toggle-active`,
        method: "PATCH",
      }),
      invalidatesTags: ["service", "eventType", "eventPackage"],
    }),
    createServicePackage: builder.mutation({
      query: (body) => ({
        url: "/services/packages",
        method: "POST",
        body,
      }),
      invalidatesTags: ["service", "eventType", "eventPackage"],
    }),
    updateServicePackage: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/services/packages/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["service", "eventType", "eventPackage"],
    }),
    deleteServicePackage: builder.mutation({
      query: (id) => ({
        url: `/services/packages/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["service", "eventType", "eventPackage"],
    }),
    getServiceStockOverview: builder.query<
      { success: boolean; data: ServiceStockOverviewResponse },
      { date?: string; serviceId?: string } | void
    >({
      query: (params) => {
        const sp = new URLSearchParams();
        if (params?.date) sp.set("date", params.date);
        if (params?.serviceId) sp.set("serviceId", params.serviceId);
        const qs = sp.toString();
        return {
          url: `/services/stock/overview${qs ? `?${qs}` : ""}`,
          method: "GET",
        };
      },
      providesTags: ["service", "event", "operations"],
    }),
    updateServiceDefaultStock: builder.mutation({
      query: ({ serviceId, dailyStock }: { serviceId: string; dailyStock: number }) => ({
        url: `/services/stock/${serviceId}/default`,
        method: "PATCH",
        body: { dailyStock },
      }),
      invalidatesTags: ["service", "operations"],
    }),
    upsertServiceDateStockOverride: builder.mutation({
      query: ({
        serviceId,
        date,
        stockLimit,
        note,
      }: {
        serviceId: string;
        date: string;
        stockLimit: number;
        note?: string | null;
      }) => ({
        url: `/services/stock/${serviceId}/date-override`,
        method: "PUT",
        body: { date, stockLimit, note },
      }),
      invalidatesTags: ["service", "operations"],
    }),
    deleteServiceDateStockOverride: builder.mutation({
      query: ({ serviceId, date }: { serviceId: string; date: string }) => ({
        url: `/services/stock/${serviceId}/date-override?date=${encodeURIComponent(date)}`,
        method: "DELETE",
      }),
      invalidatesTags: ["service", "operations"],
    }),
  }),
});

export const {
  useGetAllCategoriesQuery,
  useCreateCategoryMutation,
  useGetAllServicesQuery,
  useGetServicesByEventTypeQuery,
  useAssignServicesToEventTypeMutation,
  useCreateServiceMutation,
  useUpdateServiceMutation,
  useDeleteServiceMutation,
  useToggleActiveServiceMutation,
  useCreateServicePackageMutation,
  useUpdateServicePackageMutation,
  useDeleteServicePackageMutation,
  useGetServiceStockOverviewQuery,
  useUpdateServiceDefaultStockMutation,
  useUpsertServiceDateStockOverrideMutation,
  useDeleteServiceDateStockOverrideMutation,
} = serviceCatalogApi;
