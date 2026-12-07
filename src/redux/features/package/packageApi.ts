import { baseApi } from "../../api/baseApi";

const packageApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllPackages: builder.query<any, { includeInactive?: boolean } | void>({
      query: (params) => ({
        url: params?.includeInactive
          ? "/packages?includeInactive=true"
          : "/packages",
        method: "GET",
      }),
      providesTags: ["package"],
    }),
    createPackage: builder.mutation({
      query: (body) => ({
        url: "/packages",
        method: "POST",
        body,
      }),
      invalidatesTags: ["package", "user"],
    }),
    updatePackage: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/packages/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["package", "user"],
    }),
    deletePackage: builder.mutation({
      query: (id) => ({
        url: `/packages/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["package", "user"],
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetAllPackagesQuery,
  useCreatePackageMutation,
  useUpdatePackageMutation,
  useDeletePackageMutation,
} = packageApi;
