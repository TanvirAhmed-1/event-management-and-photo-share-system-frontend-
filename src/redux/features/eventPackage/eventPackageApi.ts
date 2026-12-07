import { baseApi } from "../../api/baseApi";
import { EventType } from "../eventType/eventTypeApi";
import { ServiceItem } from "../serviceCatalog/serviceCatalogApi";
import { FoodItem } from "../food/foodApi";

export interface EventPackageItem {
  id: string;
  name: string;
  slug: string;
  subtitle?: string | null;
  description?: string | null;
  coverImage?: string | null;
  badge?: string | null;
  eventTypeId: string;
  eventType?: EventType;
  basePrice: number;
  pricePerPerson: number;
  includedGuests: number;
  minGuests: number;
  maxGuests?: number | null;
  features: string[];
  includedServiceIds: string[];
  includedFoodItemIds: string[];
  includedServices?: ServiceItem[];
  includedFoodItems?: FoodItem[];
  includesAiPhotoShare: boolean;
  aiStorageLimitMB: number;
  isFeatured: boolean;
  isActive: boolean;
  displayOrder: number;
  _count?: {
    events?: number;
  };
}

const eventPackageApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllEventPackages: builder.query<
      { success: boolean; data: EventPackageItem[] },
      {
        eventTypeId?: string;
        eventTypeSlug?: string;
        includeInactive?: boolean;
        isFeatured?: boolean;
      } | void
    >({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params?.eventTypeId) searchParams.set("eventTypeId", params.eventTypeId);
        if (params?.eventTypeSlug) searchParams.set("eventTypeSlug", params.eventTypeSlug);
        if (params?.includeInactive) searchParams.set("includeInactive", "true");
        if (params?.isFeatured !== undefined)
          searchParams.set("isFeatured", String(params.isFeatured));
        const qs = searchParams.toString();
        return {
          url: qs ? `/event-packages?${qs}` : "/event-packages",
          method: "GET",
        };
      },
      providesTags: ["eventPackage"],
    }),
    getEventPackageById: builder.query<{ success: boolean; data: EventPackageItem }, string>({
      query: (id) => ({
        url: `/event-packages/${id}`,
        method: "GET",
      }),
      providesTags: (_res, _err, id) => [{ type: "eventPackage", id }],
    }),
    createEventPackage: builder.mutation({
      query: (body) => ({
        url: "/event-packages",
        method: "POST",
        body,
      }),
      invalidatesTags: ["eventPackage", "event", "operations"],
    }),
    updateEventPackage: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/event-packages/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["eventPackage", "event", "operations"],
    }),
    toggleActiveEventPackage: builder.mutation({
      query: (id) => ({
        url: `/event-packages/${id}/toggle-active`,
        method: "PATCH",
      }),
      invalidatesTags: ["eventPackage", "event", "operations"],
    }),
    deleteEventPackage: builder.mutation({
      query: (id) => ({
        url: `/event-packages/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["eventPackage", "event", "operations"],
    }),
    calculateEventPrice: builder.mutation({
      query: (body) => ({
        url: "/pricing/calculate",
        method: "POST",
        body,
      }),
    }),
  }),
});

export const {
  useGetAllEventPackagesQuery,
  useGetEventPackageByIdQuery,
  useCreateEventPackageMutation,
  useUpdateEventPackageMutation,
  useToggleActiveEventPackageMutation,
  useDeleteEventPackageMutation,
  useCalculateEventPriceMutation,
} = eventPackageApi;
