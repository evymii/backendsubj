"use client";

import { useState } from "react";
import { CirclePlus, Pencil, Trash2 } from "lucide-react";
import type { Venue } from "@/lib/types";
import { deleteVenue, listVenues } from "@/lib/api/venues";
import { formatDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { useFetch } from "./use-fetch";
import { useUrlParams } from "./use-url-params";
import { PageHeading } from "./page-heading";
import { DataTable, RowAction, type Column } from "./data-table";
import { AdminPagination } from "./admin-pagination";
import { ConfirmDeleteDialog } from "./confirm-delete-dialog";
import { VenueFormDialog } from "./venue-form-dialog";

/** /admin/venues — venue CRUD with the shared table + dialogs. */
export function VenuesTable() {
  const { params } = useUrlParams();
  const venues = useFetch(listVenues, { page: params.get("page") ?? undefined, limit: 10 });
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Venue | null>(null);
  const [deleting, setDeleting] = useState<Venue | null>(null);

  const columns: Column<Venue>[] = [
    { key: "name", header: "Нэр", cell: (v) => <span className="font-semibold">{v.name}</span> },
    { key: "address", header: "Хаяг", cell: (v) => v.address ?? "—" },
    {
      key: "events",
      header: "Арга хэмжээ",
      className: "text-right",
      cell: (v) => v._count?.events ?? 0,
    },
    {
      key: "created",
      header: "Нэмсэн огноо",
      className: "text-right",
      cell: (v) => formatDate(v.createdAt),
    },
    {
      key: "actions",
      header: "Үйлдэл",
      className: "w-[120px] text-right",
      cell: (v) => (
        <div className="flex justify-end gap-2">
          <RowAction
            aria-label="Засах"
            onClick={() => {
              setEditing(v);
              setFormOpen(true);
            }}
          >
            <Pencil />
          </RowAction>
          <RowAction aria-label="Устгах" onClick={() => setDeleting(v)}>
            <Trash2 />
          </RowAction>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeading
        title="Байршил"
        description="Тоглолт болох газрууд"
        action={
          <Button
            className="h-9 gap-2 px-4 shadow-xs"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            Байршил нэмэх <CirclePlus className="size-4" />
          </Button>
        }
      />

      <DataTable
        columns={columns}
        rows={venues.data?.data}
        rowKey={(v) => v.id}
        loading={venues.loading}
        error={venues.error}
        emptyText="Байршил алга"
      />
      {venues.data && (
        <AdminPagination page={venues.data.meta.page} pages={venues.data.meta.pages} />
      )}

      <VenueFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        venue={editing}
        onSaved={venues.reload}
      />

      <ConfirmDeleteDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Байршил устгах уу?"
        description={`“${deleting?.name ?? ""}” устна. Арга хэмжээтэй байршлыг устгах боломжгүй.`}
        onConfirm={async () => {
          if (!deleting) return;
          await deleteVenue(deleting.id); // 409 message is shown as a toast
          venues.reload();
        }}
      />
    </>
  );
}
