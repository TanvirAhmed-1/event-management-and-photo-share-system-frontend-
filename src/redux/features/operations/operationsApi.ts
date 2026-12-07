import { baseApi } from "../../api/baseApi";

const operationsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getScheduleOverview: builder.query({
      query: () => ({
        url: "/operations/schedule",
        method: "GET",
      }),
      providesTags: ["operations", "event", "settings"],
    }),
    upsertDateBlock: builder.mutation({
      query: (body: {
        date: string;
        status: string;
        maxEventsOverride?: number | null;
        reason?: string;
      }) => ({
        url: "/operations/date-blocks",
        method: "POST",
        body,
      }),
      invalidatesTags: ["operations", "event"],
    }),
    deleteDateBlock: builder.mutation({
      query: (id: string) => ({
        url: `/operations/date-blocks/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["operations", "event"],
    }),

    // Staff Roster
    getAllStaff: builder.query({
      query: () => ({
        url: "/operations/staff",
        method: "GET",
      }),
      providesTags: ["operations"],
    }),
    createStaff: builder.mutation({
      query: (body: {
        name: string;
        phone: string;
        email?: string;
        roleTitle: string;
        department: string;
        employmentType?: string;
        defaultDailyRate: number;
        payoutAccount?: string;
      }) => ({
        url: "/operations/staff",
        method: "POST",
        body,
      }),
      invalidatesTags: ["operations"],
    }),
    updateStaff: builder.mutation({
      query: ({ id, ...body }: { id: string; [key: string]: unknown }) => ({
        url: `/operations/staff/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["operations"],
    }),
    deleteStaff: builder.mutation({
      query: (id: string) => ({
        url: `/operations/staff/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["operations"],
    }),

    // Worker Assignments, Tagging, Positions, Benefits & Payroll
    syncEventCrewTags: builder.mutation({
      query: (body: { eventId: string; staffMemberIds: string[] }) => ({
        url: `/operations/events/${body.eventId}/crew`,
        method: "PUT",
        body: { staffMemberIds: body.staffMemberIds },
      }),
      invalidatesTags: ["operations", "event"],
    }),
    assignStaffToEvent: builder.mutation({
      query: (body: {
        eventId: string;
        staffMemberId: string;
        position: string;
        shiftStart?: string;
        shiftEnd?: string;
        baseWage: number;
        bonusAmount?: number;
        allowanceAmount?: number;
        paidAmount?: number;
        paymentMethod?: string;
        notes?: string;
      }) => ({
        url: "/operations/assignments",
        method: "POST",
        body,
      }),
      invalidatesTags: ["operations", "event"],
    }),
    updateStaffAssignment: builder.mutation({
      query: ({ id, ...body }: { id: string; [key: string]: unknown }) => ({
        url: `/operations/assignments/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["operations", "event"],
    }),
    deleteStaffAssignment: builder.mutation({
      query: (id: string) => ({
        url: `/operations/assignments/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["operations", "event"],
    }),

    // Operational Expenses
    createEventExpense: builder.mutation({
      query: (body: {
        eventId: string;
        category: string;
        title: string;
        vendorName?: string;
        amount: number;
        paidAmount?: number;
        paymentStatus?: string;
        notes?: string;
      }) => ({
        url: "/operations/expenses",
        method: "POST",
        body,
      }),
      invalidatesTags: ["operations", "event"],
    }),
    updateEventExpense: builder.mutation({
      query: ({ id, ...body }: { id: string; [key: string]: unknown }) => ({
        url: `/operations/expenses/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["operations", "event"],
    }),
    deleteEventExpense: builder.mutation({
      query: (id: string) => ({
        url: `/operations/expenses/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["operations", "event"],
    }),

    // Event P&L Accounting Report
    getAccountingReport: builder.query({
      query: () => ({
        url: "/operations/accounting",
        method: "GET",
      }),
      providesTags: ["operations", "event"],
    }),
  }),
});

export const {
  useGetScheduleOverviewQuery,
  useUpsertDateBlockMutation,
  useDeleteDateBlockMutation,
  useGetAllStaffQuery,
  useCreateStaffMutation,
  useUpdateStaffMutation,
  useDeleteStaffMutation,
  useAssignStaffToEventMutation,
  useSyncEventCrewTagsMutation,
  useUpdateStaffAssignmentMutation,
  useDeleteStaffAssignmentMutation,
  useCreateEventExpenseMutation,
  useUpdateEventExpenseMutation,
  useDeleteEventExpenseMutation,
  useGetAccountingReportQuery,
} = operationsApi;
