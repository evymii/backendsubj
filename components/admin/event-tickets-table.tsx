"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import type { Ticket } from "@/lib/types";
import { getEvent, listEventTickets } from "@/lib/api/events";
import { deleteTicket } from "@/lib/api/tickets";
import { formatDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useFetch } from "./use-fetch";
import { useUrlParams } from "./use-url-params";
import { PageHeading } from "./page-heading";
import { DataTable, RowAction, type Column } from "./data-table";
import { AdminPagination } from "./admin-pagination";
import { ConfirmDeleteDialog } from "./confirm-delete-dialog";
import { TicketFormDialog } from "./ticket-form-dialog";

const SORTS = [
  { value: "createdAt:desc", label: "Шинэ нь эхэндээ" },
  { value: "createdAt:asc", label: "Хуучин нь эхэндээ" },
  { value: "quantity:desc", label: "Тоо ширхэг (их → бага)" },
  { value: "quantity:asc", label: "Тоо ширхэг (бага → их)" },
];

type TicketsQuery = { id: string; sort: string; order: string; page?: string };
// Module level so useFetch gets a stable function.
const loadTickets = ({ id, ...query }: TicketsQuery) => listEventTickets(id, query);

/** /admin/events/[id]/tickets — tickets of one event (GET /events/:id/tickets). */
export function EventTicketsTable({ eventId }: { eventId: string }) {
  const { params, update } = useUrlParams();
  const sort = params.get("sort") ?? "createdAt";
  const order = params.get("order") ?? "desc";
  const event = useFetch(getEvent, eventId);
  const tickets = useFetch(loadTickets, {
    id: eventId,
    sort,
    order,
    page: params.get("page") ?? undefined,
  });
  const [editing, setEditing] = useState<Ticket | null>(null);
  const [deleting, setDeleting] = useState<Ticket | null>(null);

  function reload() {
    tickets.reload();
    event.reload();
  }

  const columns: Column<Ticket>[] = [
    { key: "id", header: "#", className: "w-14 text-muted-foreground", cell: (t) => t.id },
    {
      key: "buyer",
      header: "Худалдан авагч",
      cell: (t) => <span className="font-semibold">{t.buyerName}</span>,
    },
    { key: "quantity", header: "Тоо ширхэг", cell: (t) => t.quantity },
    {
      key: "note",
      header: "Тэмдэглэл",
      cell: (t) => (
        <span className="text-muted-foreground block max-w-[280px] truncate" title={t.note ?? ""}>
          {t.note ?? "—"}
        </span>
      ),
    },
    { key: "date", header: "Огноо", cell: (t) => formatDate(t.createdAt) },
    {
      key: "actions",
      header: "Үйлдэл",
      className: "text-right",
      cell: (t) => (
        <div className="flex justify-end gap-1.5">
          <RowAction aria-label="Засах" onClick={() => setEditing(t)}>
            <Pencil />
          </RowAction>
          <RowAction aria-label="Устгах" onClick={() => setDeleting(t)}>
            <Trash2 />
          </RowAction>
        </div>
      ),
    },
  ];

  const e = event.data;

  return (
    <>
      <PageHeading
        title={e ? e.title : event.error ? "Тоглолт олдсонгүй" : "Ачаалж байна…"}
        description={e ? `${e.year} · ${e.venue.name} · Тасалбарууд` : (event.error ?? "")}
        action={
          <Button asChild variant="outline" className="bg-background h-9 gap-2 rounded-md px-4">
            <Link href="/admin/events">
              <ArrowLeft /> Тоглолт руу буцах
            </Link>
          </Button>
        }
      />

      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="text-muted-foreground text-sm">
          {e && (
            <>
              Захиалга: <b className="text-foreground">{e.stats.ticketCount}</b> · Нийт тасалбар:{" "}
              <b className="text-foreground">{e.stats.totalQuantity}</b> · Дундаж:{" "}
              <b className="text-foreground">{e.stats.avgQuantity}</b>
            </>
          )}
        </div>
        <Select
          value={`${sort}:${order}`}
          onValueChange={(v) => {
            const [s, o] = v.split(":");
            update({ sort: s, order: o });
          }}
        >
          <SelectTrigger
            className="bg-background w-[240px] rounded-md data-[size=default]:h-9"
            aria-label="Эрэмбэлэх"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORTS.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        rows={tickets.data?.data}
        rowKey={(t) => t.id}
        loading={tickets.loading}
        error={tickets.error}
        emptyText="Энэ тоглолтод тасалбар алга"
      />
      {tickets.data && (
        <AdminPagination page={tickets.data.meta.page} pages={tickets.data.meta.pages} />
      )}

      <TicketFormDialog
        ticket={editing}
        onOpenChange={(open) => !open && setEditing(null)}
        onSaved={reload}
      />

      <ConfirmDeleteDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Тасалбар устгах уу?"
        description={`${deleting?.buyerName ?? ""}-ийн ${deleting?.quantity ?? ""} ширхэг тасалбар устна.`}
        onConfirm={async () => {
          if (!deleting) return;
          await deleteTicket(deleting.id);
          reload();
        }}
      />
    </>
  );
}
