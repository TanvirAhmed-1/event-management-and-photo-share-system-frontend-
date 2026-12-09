import { baseApi } from "../../api/baseApi";
import type { CompanySeoData } from "@/lib/companySeo";

export type CompanyInfo = CompanySeoData & { updatedAt?: string };

export interface PlatformSettings {
  id: string;
  maxEventsPerDay: number;
  allowSameDateRequests: boolean;
  warnAdminOnSameDate: boolean;
  serviceCities: string[];
  updatedAt: string;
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
          "maxEventsPerDay" | "allowSameDateRequests" | "warnAdminOnSameDate" | "serviceCities"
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
      number | void
    >({
      query: (limit = 25) => ({
        url: `/settings/audit-logs?limit=${limit || 25}`,
        method: "GET",
      }),
      providesTags: ["settings", "event", "payment", "user", "service"],
    }),
  }),
});

export const {
  useGetPlatformSettingsQuery,
  useUpdatePlatformSettingsMutation,
  useGetCompanyInfoQuery,
  useUpdateCompanyInfoMutation,
  useGetAuditLogsAdminQuery,
} = settingsApi;
