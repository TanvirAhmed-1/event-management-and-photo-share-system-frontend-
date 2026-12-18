import { baseApi } from "../../api/baseApi";

export interface IInquiry {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  eventType?: string | null;
  eventDate?: string | null;
  guestCount?: number | null;
  budget?: string | null;
  packageName?: string | null;
  message: string;
  status: "NEW" | "CONTACTED" | "CONVERTED" | "CLOSED";
  adminNotes?: string | null;
  createdAt: string;
}

const inquiryApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createInquiry: builder.mutation<
      { success: boolean; message: string; data: IInquiry },
      {
        name: string;
        phone: string;
        email?: string;
        eventType?: string;
        eventDate?: string;
        guestCount?: number;
        budget?: string;
        packageName?: string;
        message: string;
      }
    >({
      query: (body) => ({
        url: "/inquiries",
        method: "POST",
        body,
      }),
      invalidatesTags: ["inquiry"],
    }),
    getAdminInquiries: builder.query<{ success: boolean; data: IInquiry[] }, void>({
      query: () => ({
        url: "/inquiries/admin",
        method: "GET",
      }),
      providesTags: ["inquiry"],
    }),
    updateInquiryAdmin: builder.mutation<
      { success: boolean; data: IInquiry },
      { id: string; status?: IInquiry["status"]; adminNotes?: string | null }
    >({
      query: ({ id, ...body }) => ({
        url: `/inquiries/admin/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["inquiry"],
    }),
    deleteInquiryAdmin: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({
        url: `/inquiries/admin/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["inquiry"],
    }),
  }),
});

export const {
  useCreateInquiryMutation,
  useGetAdminInquiriesQuery,
  useUpdateInquiryAdminMutation,
  useDeleteInquiryAdminMutation,
} = inquiryApi;
