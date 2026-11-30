"use client";

import { useState } from "react";
import { CirclePlus, Pencil, Trash2 } from "lucide-react";
import type { Organizer } from "@/lib/types";
import { deleteOrganizer, listOrganizers } from "@/lib/api/organizers";
import { Button } from "@/components/ui/button";
import { useFetch } from "./use-fetch";
import { useUrlParams } from "./use-url-params";
import { PageHeading } from "./page-heading";
import { DataTable, RowAction, type Column } from "./data-table";
import { AdminPagination } from "./admin-pagination";
import { ConfirmDeleteDialog } from "./confirm-delete-dialog";
import { OrganizerFormDialog } from "./organizer-form-dialog";

/** /admin/organizers — organizer (artist) CRUD with the shared table + dialogs. */
export function OrganizersTable() {
  const { params } = useUrlParams();
  const organizers = useFetch(listOrganizers, {
    page: params.get("page") ?? undefined,
    limit: 10,
  });
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Organizer | null>(null);
  const [deleting, setDeleting] = useState<Organizer | null>(null);

  const columns: Column<Organizer>[] = [
    { key: "name", header: "Нэр", cell: (o) => <span className="font-semibold">{o.name}</span> },
    { key: "founded", header: "Үүсгэн байгуулагдсан он", cell: (o) => o.foundedYear ?? "—" },
    {
      key: "events",
      header: "Арга хэмжээ",
      className: "text-right",
      cell: (o) => o._count?.events ?? 0,
    },
    {
      key: "actions",
      header: "Үйлдэл",
      className: "w-[120px] text-right",
      cell: (o) => (
        <div className="flex justify-end gap-2">
          <RowAction
            aria-label="Засах"
            onClick={() => {
              setEditing(o);
              setFormOpen(true);
            }}
          >
            <Pencil />
          </RowAction>
          <RowAction aria-label="Устгах" onClick={() => setDeleting(o)}>
            <Trash2 />
          </RowAction>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeading
        title="Уран бүтээлч"
        description="Тоглолт зохион байгуулагч уран бүтээлчид"
        action={
          <Button
            className="h-9 gap-2 px-4 shadow-xs"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            Уран бүтээлч нэмэх <CirclePlus className="size-4" />
          </Button>
        }
      />

      <DataTable
        columns={columns}
        rows={organizers.data?.data}
        rowKey={(o) => o.id}
        loading={organizers.loading}
        error={organizers.error}
        emptyText="Уран бүтээлч алга"
      />
      {organizers.data && (
        <AdminPagination page={organizers.data.meta.page} pages={organizers.data.meta.pages} />
      )}

      <OrganizerFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        organizer={editing}
        onSaved={organizers.reload}
      />

      <ConfirmDeleteDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Уран бүтээлч устгах уу?"
        description={`“${deleting?.name ?? ""}” устна. Арга хэмжээнүүд нь үлдэнэ (уран бүтээлчгүй болно).`}
        onConfirm={async () => {
          if (!deleting) return;
          await deleteOrganizer(deleting.id);
          organizers.reload();
        }}
      />
    </>
  );
}
