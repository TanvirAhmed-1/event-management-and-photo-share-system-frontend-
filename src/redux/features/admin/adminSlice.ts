import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { BookingModeFilter } from "@/components/ui/admin/events/eventAdminUtils";
import type { PackageTab } from "@/components/ui/admin/packages/packageUtils";
import type { ServiceStatusFilter } from "@/components/ui/admin/services/serviceUtils";
import type { FoodStatusFilter } from "@/components/ui/admin/food/foodCatalogUtils";
import type { PayrollFilterStatus } from "@/components/ui/admin/accounting/WorkerPayrollTab";

export interface AdminState {
  selectedScheduleDateKey: string | null;
  scheduleSearchQuery: string;
  eventsFilter: {
    search: string;
    bookingMode: BookingModeFilter;
    status: string;
    eventTypeId: string;
    page: number;
  };
  usersFilter: {
    search: string;
    page: number;
  };
  packagesState: {
    activeTab: PackageTab;
    search: string;
    eventTypeFilter: string;
    page: number;
  };
  servicesFilter: {
    search: string;
    categoryId: string;
    pricingModel: string;
    status: ServiceStatusFilter;
    page: number;
  };
  foodFilter: {
    search: string;
    categoryId: string;
    status: FoodStatusFilter;
    page: number;
  };
  eventTypesFilter: {
    search: string;
    page: number;
  };
  blogsFilter: {
    search: string;
    page: number;
  };
  accountingState: {
    eventSearch: string;
    payrollFilter: PayrollFilterStatus;
    selectedEventId: string | null;
  };
}

const initialState: AdminState = {
  selectedScheduleDateKey: null,
  scheduleSearchQuery: "",
  eventsFilter: {
    search: "",
    bookingMode: "ALL",
    status: "ALL",
    eventTypeId: "ALL",
    page: 1,
  },
  usersFilter: {
    search: "",
    page: 1,
  },
  packagesState: {
    activeTab: "EVENT_PACKAGES",
    search: "",
    eventTypeFilter: "ALL",
    page: 1,
  },
  servicesFilter: {
    search: "",
    categoryId: "ALL",
    pricingModel: "ALL",
    status: "ALL",
    page: 1,
  },
  foodFilter: {
    search: "",
    categoryId: "ALL",
    status: "ALL",
    page: 1,
  },
  eventTypesFilter: {
    search: "",
    page: 1,
  },
  blogsFilter: {
    search: "",
    page: 1,
  },
  accountingState: {
    eventSearch: "",
    payrollFilter: "ALL",
    selectedEventId: null,
  },
};

const adminSlice = createSlice({
  name: "admin",
  initialState,
  reducers: {
    setSelectedScheduleDateKey: (state, action: PayloadAction<string | null>) => {
      state.selectedScheduleDateKey = action.payload;
    },
    setScheduleSearchQuery: (state, action: PayloadAction<string>) => {
      state.scheduleSearchQuery = action.payload;
    },
    setEventsFilter: (
      state,
      action: PayloadAction<Partial<AdminState["eventsFilter"]>>
    ) => {
      state.eventsFilter = { ...state.eventsFilter, ...action.payload };
    },
    setUsersFilter: (
      state,
      action: PayloadAction<Partial<AdminState["usersFilter"]>>
    ) => {
      state.usersFilter = { ...state.usersFilter, ...action.payload };
    },
    setPackagesState: (
      state,
      action: PayloadAction<Partial<AdminState["packagesState"]>>
    ) => {
      state.packagesState = { ...state.packagesState, ...action.payload };
    },
    setServicesFilter: (
      state,
      action: PayloadAction<Partial<AdminState["servicesFilter"]>>
    ) => {
      state.servicesFilter = { ...state.servicesFilter, ...action.payload };
    },
    setFoodFilter: (
      state,
      action: PayloadAction<Partial<AdminState["foodFilter"]>>
    ) => {
      state.foodFilter = { ...state.foodFilter, ...action.payload };
    },
    setEventTypesFilter: (
      state,
      action: PayloadAction<Partial<AdminState["eventTypesFilter"]>>
    ) => {
      state.eventTypesFilter = { ...state.eventTypesFilter, ...action.payload };
    },
    setBlogsFilter: (
      state,
      action: PayloadAction<Partial<AdminState["blogsFilter"]>>
    ) => {
      state.blogsFilter = { ...state.blogsFilter, ...action.payload };
    },
    setAccountingState: (
      state,
      action: PayloadAction<Partial<AdminState["accountingState"]>>
    ) => {
      state.accountingState = { ...state.accountingState, ...action.payload };
    },
    resetAdminState: () => initialState,
  },
});

export const {
  setSelectedScheduleDateKey,
  setScheduleSearchQuery,
  setEventsFilter,
  setUsersFilter,
  setPackagesState,
  setServicesFilter,
  setFoodFilter,
  setEventTypesFilter,
  setBlogsFilter,
  setAccountingState,
  resetAdminState,
} = adminSlice.actions;

export default adminSlice.reducer;
