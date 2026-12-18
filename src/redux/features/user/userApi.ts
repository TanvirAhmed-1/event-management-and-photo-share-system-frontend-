import { baseApi } from "../../api/baseApi";
import { updateUserPackage } from "../auth/authSlice";

const userApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getUserDashboard: builder.query({
      query: () => ({
        url: "/users/dashboard",
        method: "GET",
      }),
      providesTags: ["user"],
    }),
    updateMyProfile: builder.mutation({
      query: (body: { name?: string; phone?: string }) => ({
        url: "/users/profile",
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["user"],
    }),
    selectPackage: builder.mutation({
      query: (body) => ({
        url: "/users/select-package",
        method: "POST",
        body,
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data.success && data.data) {
            const packageId = data.data.packageId;
            dispatch(updateUserPackage({ packageId }));
          }
        } catch (error) {
          console.error("Select package mutation failed:", error);
        }
      },
      invalidatesTags: ["user"],
    }),
    getAllUsersAdmin: builder.query({
      query: () => ({
        url: "/users/admin/users",
        method: "GET",
      }),
      providesTags: ["user"],
    }),
    toggleUserActiveAdmin: builder.mutation({
      query: (id) => ({
        url: `/users/admin/users/${id}/toggle-active`,
        method: "PATCH",
      }),
      invalidatesTags: ["user", "package"],
    }),
    updateUserPackageAdmin: builder.mutation({
      query: ({ id, packageId }) => ({
        url: `/users/admin/users/${id}/update-package`,
        method: "PATCH",
        body: { packageId },
      }),
      invalidatesTags: ["user", "package"],
    }),
    createAdminUser: builder.mutation<
      { success: boolean; message: string; data: any },
      {
        name: string;
        email: string;
        phone: string;
        password: string;
        role: "ADMIN" | "SUPER_ADMIN";
      }
    >({
      query: (body) => ({
        url: "/users/admin/create",
        method: "POST",
        body,
      }),
      invalidatesTags: ["user"],
    }),
    updateUserRoleAdmin: builder.mutation<
      { success: boolean; message: string; data: any },
      { id: string; role: "USER" | "VENDOR" | "ADMIN" | "SUPER_ADMIN" }
    >({
      query: ({ id, role }) => ({
        url: `/users/admin/users/${id}/role`,
        method: "PATCH",
        body: { role },
      }),
      invalidatesTags: ["user"],
    }),
    updateUserPermissionsAdmin: builder.mutation<
      { success: boolean; message: string; data: any },
      { id: string; permissions: string[] }
    >({
      query: ({ id, permissions }) => ({
        url: `/users/admin/users/${id}/permissions`,
        method: "PATCH",
        body: { permissions },
      }),
      invalidatesTags: ["user"],
    }),
  }),
});

export const { 
  useGetUserDashboardQuery, 
  useUpdateMyProfileMutation,
  useSelectPackageMutation,
  useGetAllUsersAdminQuery,
  useToggleUserActiveAdminMutation,
  useUpdateUserPackageAdminMutation,
  useCreateAdminUserMutation,
  useUpdateUserRoleAdminMutation,
  useUpdateUserPermissionsAdminMutation
} = userApi;
