import { Suspense } from "react";
import { OrganizersTable } from "@/components/admin/organizers-table";

export default function AdminOrganizersTablePage() {
  return (
    <Suspense>
      <OrganizersTable />
    </Suspense>
  );
}
