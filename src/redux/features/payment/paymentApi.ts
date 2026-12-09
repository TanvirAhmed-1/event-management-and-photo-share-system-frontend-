import { baseApi } from "@/redux/api/baseApi";

export type MilestoneKey =
  | "ADVANCE"
  | "PRE_EVENT"
  | "FINAL_SETTLEMENT"
  | "FULL_PAYMENT"
  | "CUSTOM";

export interface MilestoneItem {
  key: "ADVANCE" | "PRE_EVENT" | "FINAL_SETTLEMENT";
  label: string;
  percentage: number;
  amount: number;
  paidPortion: number;
  remaining: number;
  dueDate: string | null;
  status: "PAID" | "PARTIAL" | "DUE" | "UPCOMING";
  description: string;
  unlocksAiCloud?: boolean;
}

export interface EventMilestoneSchedule {
  grandTotal: number;
  paid: number;
  dueAmount: number;
  paidPercent: number;
  advanceRequired: number;
  isAdvancePaid: boolean;
  isFullyPaid: boolean;
  milestones: MilestoneItem[];
  nextDueMilestone: "ADVANCE" | "PRE_EVENT" | "FINAL_SETTLEMENT" | null;
}

export interface EventPaymentSummaryResponse {
  success: boolean;
  data: {
    eventId: string;
    eventNo: string | null;
    title: string;
    status: string;
    eventDate: string | null;
    aiCloud: {
      isActive: boolean;
      storageLimitMB: number;
      source: string | null;
      expiresAt: string | null;
      unlocksOn: string;
    };
    bkashMode: "sandbox_live" | "sandbox_simulator";
    schedule: EventMilestoneSchedule;
    payments: Array<{
      id: string;
      paymentNo: string;
      invoiceNo: string | null;
      amount: number;
      currency: string;
      method: string;
      milestone: MilestoneKey;
      gateway: string | null;
      gatewayTxnId: string | null;
      bkashPaymentId: string | null;
      payerAccount: string | null;
      status: string;
      paidAt: string | null;
      createdAt: string;
      notes: string | null;
    }>;
  };
}

export const paymentApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getEventPaymentSummary: builder.query<EventPaymentSummaryResponse, string>({
      query: (eventId) => ({
        url: `/payments/event/${eventId}/summary`,
        method: "GET",
      }),
      providesTags: ["payment", "event"],
    }),

    initiateBkashPayment: builder.mutation<
      {
        success: boolean;
        data: {
          paymentId: string;
          paymentNo: string;
          invoiceNo: string | null;
          amount: number;
          milestone: MilestoneKey;
          bkashPaymentId: string;
          bkashURL: string;
          mode: string;
        };
      },
      { eventId: string; milestone: MilestoneKey; idempotencyKey?: string }
    >({
      query: (body) => ({
        url: "/payments/bkash/create",
        method: "POST",
        body,
      }),
      invalidatesTags: ["payment"],
    }),

    executeBkashSandbox: builder.mutation<
      {
        success: boolean;
        message: string;
        data: {
          status: string;
          paymentId: string;
          paymentNo?: string;
          invoiceNo?: string | null;
          trxID?: string | null;
          aiCloudActivated?: boolean;
          eventConfirmed?: boolean;
          redirectUrl: string;
        };
      },
      {
        paymentId: string;
        bkashPaymentId?: string;
        walletNumber?: string;
        otp?: string;
        pin?: string;
        action: "CONFIRM" | "CANCEL" | "FAIL";
      }
    >({
      query: (body) => ({
        url: "/payments/bkash/sandbox/execute",
        method: "POST",
        body,
      }),
      invalidatesTags: ["payment", "event", "user", "operations"],
    }),

    getPaymentReceipt: builder.query<{ success: boolean; data: any }, string>({
      query: (paymentId) => ({
        url: `/payments/${paymentId}/receipt`,
        method: "GET",
      }),
      providesTags: ["payment"],
    }),

    getAllPaymentsAdmin: builder.query<{ success: boolean; data: any }, void>({
      query: () => ({
        url: "/payments/admin/all",
        method: "GET",
      }),
      providesTags: ["payment"],
    }),

    getAdminEventPaymentOverview: builder.query<{ success: boolean; data: any }, void>({
      query: () => ({
        url: "/payments/admin/events-overview",
        method: "GET",
      }),
      providesTags: ["payment", "event", "operations"],
    }),

    recordManualPaymentAdmin: builder.mutation<
      { success: boolean; message: string; data: any },
      {
        eventId: string;
        milestone: MilestoneKey;
        method: "CASH" | "BANK_TRANSFER" | "BKASH" | "NAGAD" | "CARD" | "SSLCOMMERZ";
        amount?: number;
        referenceNo?: string;
        payerAccount?: string;
        notes?: string;
      }
    >({
      query: (body) => ({
        url: "/payments/admin/manual",
        method: "POST",
        body,
      }),
      invalidatesTags: ["payment", "event", "operations", "user"],
    }),

    refundPaymentAdmin: builder.mutation<
      { success: boolean; message: string; data: any },
      { paymentId: string; reason: string; amount?: number }
    >({
      query: ({ paymentId, ...body }) => ({
        url: `/payments/admin/${paymentId}/refund`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["payment", "event", "operations"],
    }),
  }),
});

export const {
  useGetEventPaymentSummaryQuery,
  useInitiateBkashPaymentMutation,
  useExecuteBkashSandboxMutation,
  useGetPaymentReceiptQuery,
  useGetAllPaymentsAdminQuery,
  useGetAdminEventPaymentOverviewQuery,
  useRecordManualPaymentAdminMutation,
  useRefundPaymentAdminMutation,
} = paymentApi;
