import { Suspense } from "react";
import { VenuesTable } from "@/components/admin/venues-table";

export default function AdminVenuesTablePage() {
  return (
    <Suspense>
      <VenuesTable />
    </Suspense>
  );
}
