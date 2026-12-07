import AdminServices from "@/components/ui/admin/services/AdminServices";

/**
 * Super Admin child route for managing the event services catalog.
 */
export default function AdminServicesPage() {
  return (
    <div className="max-w-[1200px] mx-auto">
      <AdminServices />
    </div>
  );
}
