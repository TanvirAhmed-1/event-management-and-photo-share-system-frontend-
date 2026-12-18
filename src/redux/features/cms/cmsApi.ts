import { baseApi } from "../../api/baseApi";

export interface IDynamicPage {
  id: string;
  title: string;
  slug: string;
  eyebrow?: string | null;
  subtitle?: string | null;
  content: string;
  coverImageUrl?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: { footerLinks: number };
}

export interface IFooterLinkItem {
  id: string;
  sectionId: string;
  label: string;
  pageId?: string | null;
  page?: {
    id: string;
    title: string;
    slug: string;
    isPublished: boolean;
  } | null;
  customUrl?: string | null;
  sortOrder: number;
  isActive: boolean;
}

export interface IFooterSectionItem {
  id: string;
  title: string;
  sortOrder: number;
  isActive: boolean;
  links: IFooterLinkItem[];
}

const cmsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPublicFooter: builder.query<{ success: boolean; data: IFooterSectionItem[] }, void>({
      query: () => ({ url: "/cms/footer", method: "GET" }),
      providesTags: ["cms"],
    }),
    getAdminPages: builder.query<{ success: boolean; data: IDynamicPage[] }, void>({
      query: () => ({ url: "/cms/admin/pages", method: "GET" }),
      providesTags: ["cms"],
    }),
    createDynamicPage: builder.mutation<
      { success: boolean; data: IDynamicPage },
      Partial<IDynamicPage>
    >({
      query: (body) => ({ url: "/cms/admin/pages", method: "POST", body }),
      invalidatesTags: ["cms"],
    }),
    updateDynamicPage: builder.mutation<
      { success: boolean; data: IDynamicPage },
      { id: string } & Partial<IDynamicPage>
    >({
      query: ({ id, ...body }) => ({
        url: `/cms/admin/pages/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["cms"],
    }),
    deleteDynamicPage: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({ url: `/cms/admin/pages/${id}`, method: "DELETE" }),
      invalidatesTags: ["cms"],
    }),
    getAdminFooter: builder.query<{ success: boolean; data: IFooterSectionItem[] }, void>({
      query: () => ({ url: "/cms/admin/footer", method: "GET" }),
      providesTags: ["cms"],
    }),
    createFooterSection: builder.mutation<
      { success: boolean; data: IFooterSectionItem },
      { title: string; sortOrder?: number; isActive?: boolean }
    >({
      query: (body) => ({ url: "/cms/admin/footer/sections", method: "POST", body }),
      invalidatesTags: ["cms"],
    }),
    updateFooterSection: builder.mutation<
      { success: boolean; data: IFooterSectionItem },
      { id: string; title?: string; sortOrder?: number; isActive?: boolean }
    >({
      query: ({ id, ...body }) => ({
        url: `/cms/admin/footer/sections/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["cms"],
    }),
    deleteFooterSection: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({ url: `/cms/admin/footer/sections/${id}`, method: "DELETE" }),
      invalidatesTags: ["cms"],
    }),
    createFooterLink: builder.mutation<
      { success: boolean; data: IFooterLinkItem },
      {
        sectionId: string;
        label: string;
        pageId?: string | null;
        customUrl?: string | null;
        sortOrder?: number;
        isActive?: boolean;
      }
    >({
      query: (body) => ({ url: "/cms/admin/footer/links", method: "POST", body }),
      invalidatesTags: ["cms"],
    }),
    updateFooterLink: builder.mutation<
      { success: boolean; data: IFooterLinkItem },
      {
        id: string;
        sectionId?: string;
        label?: string;
        pageId?: string | null;
        customUrl?: string | null;
        sortOrder?: number;
        isActive?: boolean;
      }
    >({
      query: ({ id, ...body }) => ({
        url: `/cms/admin/footer/links/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["cms"],
    }),
    deleteFooterLink: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({ url: `/cms/admin/footer/links/${id}`, method: "DELETE" }),
      invalidatesTags: ["cms"],
    }),
  }),
});

export const {
  useGetPublicFooterQuery,
  useGetAdminPagesQuery,
  useCreateDynamicPageMutation,
  useUpdateDynamicPageMutation,
  useDeleteDynamicPageMutation,
  useGetAdminFooterQuery,
  useCreateFooterSectionMutation,
  useUpdateFooterSectionMutation,
  useDeleteFooterSectionMutation,
  useCreateFooterLinkMutation,
  useUpdateFooterLinkMutation,
  useDeleteFooterLinkMutation,
} = cmsApi;
