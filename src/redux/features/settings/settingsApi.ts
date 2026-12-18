import { baseApi } from "../../api/baseApi";
import type { CompanySeoData } from "@/lib/companySeo";

export type CompanyInfo = CompanySeoData & { updatedAt?: string };

export interface PlatformSettings {
  id: string;
  maxEventsPerDay: number;
  allowSameDateRequests: boolean;
  warnAdminOnSameDate: boolean;
  serviceCities: string[];
  cancellationPolicy?: string;
  draftHoldHours?: number;
  updatedAt: string;
}

export interface PublicPlatformStats {
  totalEvents: number;
  completedEvents: number;
  totalPhotos: number;
  activeServices: number;
  averageRating: number;
  totalReviews: number;
}

const settingsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPlatformSettings: builder.query<{ success: boolean; data: PlatformSettings }, void>({
      query: () => ({
        url: "/settings",
        method: "GET",
      }),
      providesTags: ["settings"],
    }),
    updatePlatformSettings: builder.mutation<
      { success: boolean; data: PlatformSettings },
      Partial<
        Pick<
          PlatformSettings,
          "maxEventsPerDay" | "allowSameDateRequests" | "warnAdminOnSameDate" | "serviceCities" | "cancellationPolicy" | "draftHoldHours"
        >
      >
    >({
      query: (body) => ({
        url: "/settings",
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["settings", "event"],
    }),
    getCompanyInfo: builder.query<{ success: boolean; data: CompanyInfo }, void>({
      query: () => ({
        url: "/settings/company-info",
        method: "GET",
      }),
      providesTags: ["settings"],
    }),
    updateCompanyInfo: builder.mutation<
      { success: boolean; message: string; data: CompanyInfo },
      Partial<CompanyInfo>
    >({
      query: (body) => ({
        url: "/settings/company-info",
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["settings"],
    }),
    getAuditLogsAdmin: builder.query<
      { success: boolean; data: any[] },
      number | { limit?: number; entity?: string; entityId?: string } | void
    >({
      query: (arg) => {
        const params = new URLSearchParams();
        if (typeof arg === "number") {
          params.set("limit", String(arg));
        } else if (arg && typeof arg === "object") {
          if (arg.limit) params.set("limit", String(arg.limit));
          if (arg.entity) params.set("entity", arg.entity);
          if (arg.entityId) params.set("entityId", arg.entityId);
        } else {
          params.set("limit", "25");
        }
        return {
          url: `/settings/audit-logs?${params.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["settings", "event", "payment", "user", "service"],
    }),
    getPublicStats: builder.query<{ success: boolean; data: PublicPlatformStats }, void>({
      query: () => ({
        url: "/settings/public-stats",
        method: "GET",
      }),
      providesTags: ["settings", "event", "review", "service"],
    }),
  }),
});

export const {
  useGetPlatformSettingsQuery,
  useUpdatePlatformSettingsMutation,
  useGetCompanyInfoQuery,
  useUpdateCompanyInfoMutation,
  useGetAuditLogsAdminQuery,
  useGetPublicStatsQuery,
} = settingsApi;
