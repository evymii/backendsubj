"use client";

import { useState } from "react";
import Link from "next/link";
import { CirclePlus, Pencil, Ticket, Trash2 } from "lucide-react";
import type { Event } from "@/lib/types";
import { deleteEvent, listEvents } from "@/lib/api/events";
import { listOrganizers } from "@/lib/api/organizers";
import { listVenues } from "@/lib/api/venues";
import { formatDuration } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { useFetch } from "./use-fetch";
import { useUrlParams } from "./use-url-params";
import { PageHeading } from "./page-heading";
import { DataTable, RowAction, rowActionClass, type Column } from "./data-table";
import { AdminPagination } from "./admin-pagination";
import { EventsToolbar } from "./events-toolbar";
import { ConfirmDeleteDialog } from "./confirm-delete-dialog";
import { EventFormDialog } from "./event-form-dialog";

// Stable loaders for useFetch (dropdown data, max 50 rows).
const loadOrganizers = () => listOrganizers({ limit: 50 });
const loadVenues = () => listVenues({ limit: 50 });

/** /admin/events — event CRUD table (design 297:7432). */
export function EventsTable() {
  const { params } = useUrlParams();
  const events = useFetch(listEvents, {
    q: params.get("q") ?? undefined,
    organizerId: params.get("organizerId") ?? undefined,
    page: params.get("page") ?? undefined,
    sort: "createdAt",
    order: "desc",
    limit: 10,
  });
  const organizers = useFetch(loadOrganizers, {});
  const venues = useFetch(loadVenues, {});

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Event | null>(null);
  const [deleting, setDeleting] = useState<Event | null>(null);

  const columns: Column<Event>[] = [
    { key: "id", header: "#", className: "w-14 text-muted-foreground", cell: (e) => e.id },
    {
      key: "title",
      header: "Тоглолтын нэр",
      cell: (e) => (
        <span className="block max-w-[240px] truncate font-semibold" title={e.title}>
          {e.title}
        </span>
      ),
    },
    { key: "year", header: "Он", cell: (e) => e.year },
    { key: "duration", header: "Хугацаа", cell: (e) => formatDuration(e.durationMin) },
    {
      key: "venue",
      header: "Байршил",
      cell: (e) => <span className="block max-w-[160px] truncate">{e.venue.name}</span>,
    },
    {
      key: "organizer",
      header: "Зохион байгуулагч",
      cell: (e) => <span className="block max-w-[160px] truncate">{e.organizer?.name ?? "—"}</span>,
    },
    {
      key: "open",
      header: "Борлуулалт",
      cell: (e) =>
        e.isOpen ? (
          <span className="text-emerald-600">Нээлттэй</span>
        ) : (
          <span className="text-muted-foreground">Хаалттай</span>
        ),
    },
    {
      key: "actions",
      header: "Үйлдэл",
      className: "text-right",
      cell: (e) => (
        <div className="flex justify-end gap-1.5">
          <RowAction
            aria-label="Засах"
            onClick={() => {
              setEditing(e);
              setFormOpen(true);
            }}
          >
            <Pencil />
          </RowAction>
          <Link
            href={`/admin/events/${e.id}/tickets`}
            className={rowActionClass}
            aria-label="Тасалбарууд"
            title="Тасалбарууд"
          >
            <Ticket />
          </Link>
          <RowAction aria-label="Устгах" onClick={() => setDeleting(e)}>
            <Trash2 />
          </RowAction>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeading
        title="Тоглолт"
        description="Бүх тоглолт, арга хэмжээ"
        action={
          <Button
            className="h-9 gap-2 px-4 shadow-xs"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            Тоглолт нэмэх <CirclePlus className="size-4" />
          </Button>
        }
      />

      <EventsToolbar organizers={organizers.data?.data ?? []} />

      <DataTable
        columns={columns}
        rows={events.data?.data}
        rowKey={(e) => e.id}
        loading={events.loading}
        error={events.error}
        emptyText="Тоглолт олдсонгүй"
      />
      {events.data && (
        <AdminPagination page={events.data.meta.page} pages={events.data.meta.pages} />
      )}

      <EventFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        event={editing}
        venues={venues.data?.data ?? []}
        organizers={organizers.data?.data ?? []}
        onSaved={events.reload}
      />

      <ConfirmDeleteDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Тоглолт устгах уу?"
        description={
          <>
            “{deleting?.title}” болон түүний бүх тасалбар устна (Cascade). Энэ үйлдлийг буцаах
            боломжгүй.
          </>
        }
        onConfirm={async () => {
          if (!deleting) return;
          await deleteEvent(deleting.id);
          events.reload();
        }}
      />
    </>
  );
}
