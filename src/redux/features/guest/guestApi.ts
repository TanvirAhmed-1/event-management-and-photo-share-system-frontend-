import { baseApi } from "../../api/baseApi";

export type GuestRsvpStatus = "INVITED" | "CONFIRMED" | "MAYBE" | "DECLINED";
export type GuestGroup =
  | "BRIDE_SIDE"
  | "GROOM_SIDE"
  | "FAMILY"
  | "FRIENDS"
  | "VIP"
  | "CORPORATE"
  | "OTHER";

export interface EventGuest {
  id: string;
  eventId?: string;
  name: string;
  phone?: string | null;
  email?: string | null;
  group: GuestGroup;
  isVip: boolean;
  partySize: number;
  rsvpStatus: GuestRsvpStatus;
  mealPreference?: string | null;
  tableNumber?: string | null;
  notes?: string | null;
  inviteToken: string;
  passCode: string;
  invitedAt?: string | null;
  respondedAt?: string | null;
  checkedInAt?: string | null;
  checkedInCount: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface GuestSummary {
  totalRecords: number;
  totalInvitedHeadcount: number;
  confirmedRecords: number;
  confirmedHeadcount: number;
  maybeRecords: number;
  maybeHeadcount: number;
  pendingRecords: number;
  pendingHeadcount: number;
  declinedRecords: number;
  declinedHeadcount: number;
  vipRecords: number;
  vipHeadcount: number;
  checkedInRecords: number;
  checkedInHeadcount: number;
  bookedGuestCount: number;
  headcountDelta: number;
  mealBreakdown: Record<string, number>;
  groupBreakdown: Record<
    string,
    { records: number; headcount: number; confirmedHeadcount: number }
  >;
}

export interface GuestEventMeta {
  id: string;
  eventNo?: string | null;
  title: string;
  eventTypeName?: string | null;
  eventDate?: string | null;
  eventTime?: string | null;
  venue?: string | null;
  coverImage?: string | null;
  guestCount?: number;
  status: string;
  rsvpEnabled: boolean;
  isGalleryPublic: boolean;
  requiresPin: boolean;
  photoCount?: number;
  hostName?: string;
}

export interface EventGuestsResponse {
  event: GuestEventMeta;
  summary: GuestSummary;
  guests: EventGuest[];
}

export interface PublicEventGuestResponse {
  event: GuestEventMeta;
  guest: EventGuest | null;
  isNew?: boolean;
}

const guestApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getEventGuests: builder.query<
      { success: boolean; data: EventGuestsResponse },
      {
        eventId: string;
        search?: string;
        rsvpStatus?: string;
        group?: string;
        checkedIn?: string;
      }
    >({
      query: ({ eventId, search, rsvpStatus, group, checkedIn }) => {
        const sp = new URLSearchParams();
        if (search?.trim()) sp.set("search", search.trim());
        if (rsvpStatus && rsvpStatus !== "ALL") sp.set("rsvpStatus", rsvpStatus);
        if (group && group !== "ALL") sp.set("group", group);
        if (checkedIn) sp.set("checkedIn", checkedIn);
        const qs = sp.toString();
        return {
          url: `/guests/event/${eventId}${qs ? `?${qs}` : ""}`,
          method: "GET",
        };
      },
      providesTags: (_res, _err, arg) => [
        "guest",
        { type: "guest", id: arg.eventId },
      ],
    }),
    createEventGuest: builder.mutation<
      { success: boolean; message: string; data: EventGuest },
      {
        eventId: string;
        body: {
          name: string;
          phone?: string | null;
          email?: string | null;
          group?: GuestGroup;
          isVip?: boolean;
          partySize?: number;
          rsvpStatus?: GuestRsvpStatus;
          mealPreference?: string | null;
          tableNumber?: string | null;
          notes?: string | null;
        };
      }
    >({
      query: ({ eventId, body }) => ({
        url: `/guests/event/${eventId}`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_res, _err, arg) => [
        "guest",
        { type: "guest", id: arg.eventId },
      ],
    }),
    bulkImportGuests: builder.mutation<
      {
        success: boolean;
        message: string;
        data: { createdCount: number; skippedCount: number; guests: EventGuest[] };
      },
      {
        eventId: string;
        guests: Array<{
          name: string;
          phone?: string | null;
          email?: string | null;
          group?: GuestGroup;
          isVip?: boolean;
          partySize?: number;
          rsvpStatus?: GuestRsvpStatus;
          mealPreference?: string | null;
          tableNumber?: string | null;
          notes?: string | null;
        }>;
      }
    >({
      query: ({ eventId, guests }) => ({
        url: `/guests/event/${eventId}/bulk-import`,
        method: "POST",
        body: { guests },
      }),
      invalidatesTags: (_res, _err, arg) => [
        "guest",
        { type: "guest", id: arg.eventId },
      ],
    }),
    updateEventGuest: builder.mutation<
      { success: boolean; message: string; data: EventGuest },
      {
        guestId: string;
        eventId?: string;
        body: Partial<{
          name: string;
          phone: string | null;
          email: string | null;
          group: GuestGroup;
          isVip: boolean;
          partySize: number;
          rsvpStatus: GuestRsvpStatus;
          mealPreference: string | null;
          tableNumber: string | null;
          notes: string | null;
          invitedAt: string | null;
        }>;
      }
    >({
      query: ({ guestId, body }) => ({
        url: `/guests/${guestId}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_res, _err, arg) =>
        arg.eventId ? ["guest", { type: "guest", id: arg.eventId }] : ["guest"],
    }),
    deleteEventGuest: builder.mutation<
      { success: boolean; message: string },
      { guestId: string; eventId?: string }
    >({
      query: ({ guestId }) => ({
        url: `/guests/${guestId}`,
        method: "DELETE",
      }),
      invalidatesTags: (_res, _err, arg) =>
        arg.eventId ? ["guest", { type: "guest", id: arg.eventId }] : ["guest"],
    }),
    checkInGuest: builder.mutation<
      { success: boolean; message: string; data: EventGuest },
      {
        eventId: string;
        guestId?: string;
        passCode?: string;
        checkedInCount?: number;
        undo?: boolean;
      }
    >({
      query: ({ eventId, ...body }) => ({
        url: `/guests/event/${eventId}/check-in`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_res, _err, arg) => [
        "guest",
        { type: "guest", id: arg.eventId },
      ],
    }),
    syncGuestCount: builder.mutation<
      {
        success: boolean;
        message: string;
        data: { syncedGuestCount: number; mode: string; event: unknown };
      },
      { eventId: string; mode?: "CONFIRMED" | "CONFIRMED_AND_MAYBE" }
    >({
      query: ({ eventId, mode = "CONFIRMED" }) => ({
        url: `/guests/event/${eventId}/sync-guest-count`,
        method: "POST",
        body: { mode },
      }),
      invalidatesTags: (_res, _err, arg) => [
        "guest",
        { type: "guest", id: arg.eventId },
        "event",
        { type: "event", id: arg.eventId },
        "operations",
      ],
    }),
    updateEventGuestSettings: builder.mutation<
      {
        success: boolean;
        message: string;
        data: { id: string; rsvpEnabled: boolean; isGalleryPublic: boolean };
      },
      { eventId: string; rsvpEnabled?: boolean; isGalleryPublic?: boolean }
    >({
      query: ({ eventId, ...body }) => ({
        url: `/guests/event/${eventId}/settings`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_res, _err, arg) => [
        "guest",
        { type: "guest", id: arg.eventId },
        "event",
        { type: "event", id: arg.eventId },
      ],
    }),
    getPublicEventGuestInfo: builder.query<
      { success: boolean; data: PublicEventGuestResponse },
      { eventId: string; token?: string | null; passCode?: string | null }
    >({
      query: ({ eventId, token, passCode }) => {
        const sp = new URLSearchParams();
        if (token) sp.set("token", token);
        if (passCode) sp.set("passCode", passCode);
        const qs = sp.toString();
        return {
          url: `/guests/public/event/${encodeURIComponent(eventId)}${qs ? `?${qs}` : ""}`,
          method: "GET",
        };
      },
      providesTags: ["guest"],
    }),
    submitPublicRsvp: builder.mutation<
      { success: boolean; message: string; data: PublicEventGuestResponse },
      {
        eventId: string;
        body: {
          inviteToken?: string | null;
          name: string;
          phone: string;
          email?: string | null;
          rsvpStatus: "CONFIRMED" | "MAYBE" | "DECLINED";
          partySize: number;
          mealPreference?: string | null;
          notes?: string | null;
        };
      }
    >({
      query: ({ eventId, body }) => ({
        url: `/guests/public/event/${encodeURIComponent(eventId)}/rsvp`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["guest"],
    }),
  }),
});

export const {
  useGetEventGuestsQuery,
  useCreateEventGuestMutation,
  useBulkImportGuestsMutation,
  useUpdateEventGuestMutation,
  useDeleteEventGuestMutation,
  useCheckInGuestMutation,
  useSyncGuestCountMutation,
  useUpdateEventGuestSettingsMutation,
  useGetPublicEventGuestInfoQuery,
  useSubmitPublicRsvpMutation,
} = guestApi;
