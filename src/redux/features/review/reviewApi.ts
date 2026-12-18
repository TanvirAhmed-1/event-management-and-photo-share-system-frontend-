import { baseApi } from "../../api/baseApi";

export interface IReview {
  id: string;
  name: string;
  roleLabel?: string;
  rating: number;
  comment: string;
  imageUrl?: string;
  showOnHome?: boolean;
  userId?: string;
  eventId?: string;
  createdAt: string;
}

export interface IUpdateReviewPayload {
  id: string;
  name?: string;
  roleLabel?: string;
  rating?: number;
  comment?: string;
  showOnHome?: boolean;
}

const reviewApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllReviews: builder.query<{ success: boolean; message: string; data: IReview[] }, void>({
      query: () => ({
        url: "/reviews",
        method: "GET",
      }),
      providesTags: ["review"],
    }),
    getAdminReviews: builder.query<{ success: boolean; message: string; data: IReview[] }, void>({
      query: () => ({
        url: "/reviews/admin",
        method: "GET",
      }),
      providesTags: ["review"],
    }),
    createReview: builder.mutation<{ success: boolean; message: string; data: IReview }, FormData>({
      query: (formData) => ({
        url: "/reviews",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["review"],
    }),
    updateReview: builder.mutation<{ success: boolean; message: string; data: IReview }, IUpdateReviewPayload>({
      query: ({ id, ...body }) => ({
        url: `/reviews/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["review"],
    }),
    deleteReview: builder.mutation<{ success: boolean; message: string; data: null }, string>({
      query: (id) => ({
        url: `/reviews/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["review"],
    }),
  }),
});

export const {
  useGetAllReviewsQuery,
  useGetAdminReviewsQuery,
  useCreateReviewMutation,
  useUpdateReviewMutation,
  useDeleteReviewMutation,
} = reviewApi;
