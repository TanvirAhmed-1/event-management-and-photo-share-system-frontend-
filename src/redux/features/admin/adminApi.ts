/**
 * Centralized barrel exporting all Admin RTK Query hooks & Redux state actions
 * so every Admin module shares unified caching, tag invalidation, and UI state.
 */
export * from "./adminSlice";
export * from "../event/eventApi";
export * from "../user/userApi";
export * from "../package/packageApi";
export * from "../eventPackage/eventPackageApi";
export * from "../eventType/eventTypeApi";
export * from "../serviceCatalog/serviceCatalogApi";
export * from "../food/foodApi";
export * from "../operations/operationsApi";
export * from "../settings/settingsApi";
export * from "../blog/blogApi";
