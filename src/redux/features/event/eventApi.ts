import { baseApi } from "../../api/baseApi";

const eventApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllEvents: builder.query({
      query: () => ({
        url: "/events",
        method: "GET",
      }),
      providesTags: ["event"],
    }),
    getEventById: builder.query({
      query: (id) => ({
        url: `/events/${id}`,
        method: "GET",
      }),
      providesTags: (result, error, id) => [{ type: "event", id }],
    }),
    createEvent: builder.mutation({
      query: (body) => ({
        url: "/events",
        method: "POST",
        body,
      }),
      invalidatesTags: ["event", "user", "operations", "service"],
    }),
    updateEvent: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/events/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (result, error, { id }) => ["event", { type: "event", id }, "user", "operations", "service"],
    }),
    selectServices: builder.mutation({
      query: ({ id, services }) => ({
        url: `/events/${id}/services`,
        method: "PUT",
        body: { services },
      }),
      invalidatesTags: (result, error, { id }) => ["event", { type: "event", id }, "operations", "service"],
    }),
    selectFood: builder.mutation({
      query: ({ id, items }) => ({
        url: `/events/${id}/food`,
        method: "PUT",
        body: { items },
      }),
      invalidatesTags: (result, error, { id }) => ["event", { type: "event", id }, "operations"],
    }),
    previewEventBudget: builder.query({
      query: (id) => ({
        url: `/events/${id}/budget-preview`,
        method: "GET",
      }),
      providesTags: (result, error, id) => [{ type: "event", id }],
    }),
    confirmEvent: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/events/${id}/confirm`,
        method: "POST",
        body,
      }),
      invalidatesTags: (result, error, { id }) => ["event", { type: "event", id }, "operations", "service"],
    }),
    updateGuestCount: builder.mutation({
      query: ({ id, guestCount }) => ({
        url: `/events/${id}/guest-count`,
        method: "PATCH",
        body: { guestCount },
      }),
      invalidatesTags: (result, error, { id }) => ["event", { type: "event", id }, "operations"],
    }),
    deleteEvent: builder.mutation({
      query: (id) => ({
        url: `/events/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["event", "user", "operations", "service"],
    }),
    toggleEventActiveAdmin: builder.mutation({
      query: (id) => ({
        url: `/events/admin/events/${id}/toggle-active`,
        method: "PATCH",
      }),
      invalidatesTags: ["event", "operations"],
    }),
    getDateAvailability: builder.query({
      query: () => ({
        url: "/events/availability",
        method: "GET",
      }),
      providesTags: ["event", "settings", "operations"],
    }),
    updateEventStatusAdmin: builder.mutation({
      query: ({ id, status, allowMultipleOverride }) => ({
        url: `/events/admin/events/${id}/status`,
        method: "PATCH",
        body: { status, allowMultipleOverride },
      }),
      invalidatesTags: ["event", "operations", "service"],
    }),
    customCreateEvent: builder.mutation({
      query: (body) => ({
        url: "/events/custom-create",
        method: "POST",
        body,
      }),
      invalidatesTags: ["event", "user", "operations", "service"],
    }),
    cancelEvent: builder.mutation<
      { success: boolean; message: string; data: any },
      { id: string; reason: string }
    >({
      query: ({ id, reason }) => ({
        url: `/events/${id}/cancel`,
        method: "POST",
        body: { reason },
      }),
      invalidatesTags: ["event", "service", "operations", "user", "payment"],
    }),
    checkVendorAvailability: builder.query({
      query: ({
        date,
        serviceIds,
        excludeEventId,
      }: {
        date: string;
        serviceIds?: string[];
        excludeEventId?: string;
      }) => ({
        url: `/vendors/availability?date=${encodeURIComponent(date)}${
          serviceIds && serviceIds.length > 0 ? `&serviceIds=${serviceIds.join(",")}` : ""
        }${excludeEventId ? `&excludeEventId=${encodeURIComponent(excludeEventId)}` : ""}`,
        method: "GET",
      }),
      providesTags: ["service", "event", "operations"],
    }),
    getPublicGalleries: builder.query<
      {
        success: boolean;
        data: Array<{
          id: string;
          title: string;
          eventDate?: string | null;
          venue?: string | null;
          photoCount: number;
          requiresPin: boolean;
        }>;
      },
      void
    >({
      query: () => ({
        url: "/events/public-galleries",
        method: "GET",
      }),
      providesTags: ["event"],
    }),
    updateGalleryPin: builder.mutation<
      { success: boolean; message: string; data: { id: string; galleryPin: string | null } },
      { eventId: string; pin: string | null }
    >({
      query: ({ eventId, pin }) => ({
        url: `/events/${eventId}/gallery-pin`,
        method: "PATCH",
        body: { pin },
      }),
      invalidatesTags: ["event"],
    }),
  }),
});

export const {
  useGetAllEventsQuery,
  useGetEventByIdQuery,
  useCreateEventMutation,
  useUpdateEventMutation,
  useSelectServicesMutation,
  useSelectFoodMutation,
  usePreviewEventBudgetQuery,
  useConfirmEventMutation,
  useUpdateGuestCountMutation,
  useDeleteEventMutation,
  useToggleEventActiveAdminMutation,
  useGetDateAvailabilityQuery,
  useUpdateEventStatusAdminMutation,
  useCustomCreateEventMutation,
  useCancelEventMutation,
  useCheckVendorAvailabilityQuery,
  useGetPublicGalleriesQuery,
  useUpdateGalleryPinMutation,
} = eventApi;
