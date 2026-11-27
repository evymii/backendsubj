import { Suspense } from "react";
import { RefundsTable } from "@/components/admin/refunds-table";

/** Refund requests (design 297:8034). */
export default function AdminRefundsPage() {
  return (
    <Suspense>
      <RefundsTable />
    </Suspense>
  );
}
