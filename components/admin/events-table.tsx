"use client";

import { useState } from "react";
import Link from "next/link";
import { CirclePlus, Pencil, Star, Ticket, Trash2 } from "lucide-react";
import type { Event } from "@/lib/types";
import { deleteEvent, listEvents } from "@/lib/api/events";
import { listOrganizers } from "@/lib/api/organizers";
import { listVenues } from "@/lib/api/venues";
import { formatPrice, formatShortDate } from "@/lib/format";
import { estimatedRevenue } from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { useFetch } from "./use-fetch";
import { useUrlParams } from "./use-url-params";
import { PageHeading } from "./page-heading";
import { DataTable, RowAction, SoldCell, rowActionClass, type Column } from "./data-table";
import { AdminPagination } from "./admin-pagination";
import { EventsToolbar } from "./events-toolbar";
import { ConfirmDeleteDialog } from "./confirm-delete-dialog";
import { EventFormDialog } from "./event-form-dialog";
import { FeatureDialog } from "./feature-dialog";

// Stable loaders for useFetch (dropdown data, max 50 rows).
const loadOrganizers = () => listOrganizers({ limit: 50 });
const loadVenues = () => listVenues({ limit: 50 });

/** "10/23" like the design. */
const shortDate = (iso: string | null) => formatShortDate(iso).replace(".", "/");

/** /admin/events — "Тасалбар" table (design 297:7432 + 297:9387 cell format). */
export function EventsTable() {
  const { params } = useUrlParams();
  const events = useFetch(listEvents, {
    q: params.get("q") ?? undefined,
    organizerId: params.get("organizerId") ?? undefined,
    date: params.get("date") ?? undefined,
    page: params.get("page") ?? undefined,
    sort: "createdAt",
    order: "desc",
    limit: 10,
  });
  const organizers = useFetch(loadOrganizers, {});
  const venues = useFetch(loadVenues, {});

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Event | null>(null);
  const [featuring, setFeaturing] = useState<Event | null>(null);
  const [deleting, setDeleting] = useState<Event | null>(null);

  const columns: Column<Event>[] = [
    {
      key: "featured",
      header: "Онцлох",
      className: "w-[64px] px-2 text-center",
      cell: (e) =>
        e.isFeatured ? <Star className="mx-auto size-4 fill-current" aria-label="Онцлох" /> : null,
    },
    {
      key: "title",
      header: "Тоглолтын нэр",
      cell: (e) => (
        <span className="block max-w-[160px] truncate font-semibold" title={e.title}>
          {e.title}
        </span>
      ),
    },
    {
      key: "artist",
      header: "Артист",
      cell: (e) => {
        const names = [e.organizer?.name, e.specialGuests].filter(Boolean).join(", ");
        return (
          <span className="block max-w-[110px] truncate" title={names}>
            {names || "—"}
          </span>
        );
      },
    },
    {
      key: "total",
      header: "Нийт тоо",
      className: "px-2",
      cell: (e) => (
        <SoldCell
          sold={e.sold?.total ?? 0}
          capacity={e.vipCapacity + e.regularCapacity + e.standingCapacity}
        />
      ),
    },
    {
      key: "vip",
      header: "VIP",
      className: "px-2",
      cell: (e) => <SoldCell sold={e.sold?.VIP ?? 0} capacity={e.vipCapacity} />,
    },
    {
      key: "regular",
      header: "Regular",
      className: "px-2",
      cell: (e) => <SoldCell sold={e.sold?.REGULAR ?? 0} capacity={e.regularCapacity} />,
    },
    {
      key: "standing",
      header: "Задгай",
      className: "px-2",
      cell: (e) => <SoldCell sold={e.sold?.STANDING ?? 0} capacity={e.standingCapacity} />,
    },
    { key: "date", header: "Тоглох өдөр", className: "px-2", cell: (e) => shortDate(e.startsAt) },
    {
      key: "revenue",
      header: "Нийт ашиг",
      className: "text-right",
      cell: (e) => <span className="font-medium">{formatPrice(estimatedRevenue(e))}</span>,
    },
    {
      key: "actions",
      header: "Үйлдэл",
      className: "text-right",
      cell: (e) => (
        <div className="flex justify-end gap-1.5">
          <RowAction aria-label="Онцлох болгох" onClick={() => setFeaturing(e)}>
            <Star className={e.isFeatured ? "fill-current" : undefined} />
          </RowAction>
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
            title="Худалдсан тасалбарууд"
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
        title="Тасалбар"
        description="Идэвхитэй зарагдаж буй тасалбарууд"
        action={
          <Button
            className="h-9 gap-2 px-4 shadow-xs"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            Тасалбар нэмэх <CirclePlus className="size-4" />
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
        onOrganizerCreated={organizers.reload}
        onSaved={events.reload}
      />

      <FeatureDialog
        event={featuring}
        onOpenChange={(open) => !open && setFeaturing(null)}
        onSaved={events.reload}
      />

      <ConfirmDeleteDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Тоглолт устгах уу?"
        description={
          <>
            “{deleting?.title}” болон түүний бүх худалдсан тасалбар устна. Энэ үйлдлийг буцаах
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
