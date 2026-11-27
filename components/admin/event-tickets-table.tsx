"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Trash2 } from "lucide-react";
import type { Ticket } from "@/lib/types";
import { getEvent, listEventTickets } from "@/lib/api/events";
import { deleteTicket } from "@/lib/api/tickets";
import { formatDate, formatPrice, formatTime } from "@/lib/format";
import { TIER_COLOR, TIER_LABEL } from "@/lib/pricing";
import { StatusBadge } from "@/components/account/status-badge";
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
import { DataTable, RowAction, SoldCell, type Column } from "./data-table";
import { AdminPagination } from "./admin-pagination";
import { ConfirmDeleteDialog } from "./confirm-delete-dialog";

const SORTS = [
  { value: "createdAt:desc", label: "Шинэ нь эхэндээ" },
  { value: "createdAt:asc", label: "Хуучин нь эхэндээ" },
  { value: "quantity:desc", label: "Тоо ширхэг (их → бага)" },
  { value: "quantity:asc", label: "Тоо ширхэг (бага → их)" },
];

type TicketsQuery = { id: string; sort: string; order: string; page?: string };
// Module level so useFetch gets a stable function.
const loadTickets = ({ id, ...query }: TicketsQuery) => listEventTickets(id, query);

/** /admin/events/[id]/tickets — tickets sold for one event. */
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
  const [deleting, setDeleting] = useState<Ticket | null>(null);

  const columns: Column<Ticket>[] = [
    { key: "id", header: "#", className: "w-14 text-muted-foreground", cell: (t) => t.id },
    {
      key: "buyer",
      header: "Худалдан авагч",
      cell: (t) => <span className="font-semibold">{t.buyerName}</span>,
    },
    {
      key: "contact",
      header: "Холбоо барих",
      cell: (t) => (
        <div className="text-sm leading-5">
          <div>{t.buyerEmail ?? "—"}</div>
          <div className="text-muted-foreground">{t.buyerPhone ?? ""}</div>
        </div>
      ),
    },
    {
      key: "tier",
      header: "Төрөл",
      cell: (t) => <span className={TIER_COLOR[t.tier].text}>{TIER_LABEL[t.tier]}</span>,
    },
    { key: "quantity", header: "Тоо", className: "text-right", cell: (t) => t.quantity },
    {
      key: "unit",
      header: "Нэгж үнэ",
      className: "text-right",
      cell: (t) => formatPrice(t.unitPrice),
    },
    {
      key: "total",
      header: "Нийт",
      className: "text-right",
      cell: (t) => <span className="font-medium">{formatPrice(t.unitPrice * t.quantity)}</span>,
    },
    { key: "status", header: "Төлөв", cell: (t) => <StatusBadge status={t.status} /> },
    {
      key: "date",
      header: "Огноо",
      cell: (t) => `${formatDate(t.createdAt)} ${formatTime(t.createdAt)}`,
    },
    {
      key: "actions",
      header: "Үйлдэл",
      className: "text-right",
      cell: (t) => (
        <div className="flex justify-end">
          <RowAction aria-label="Устгах" onClick={() => setDeleting(t)}>
            <Trash2 />
          </RowAction>
        </div>
      ),
    },
  ];

  const e = event.data;
  const capacity = e ? e.vipCapacity + e.regularCapacity + e.standingCapacity : 0;

  return (
    <>
      <PageHeading
        title={e ? e.title : event.error ? "Тоглолт олдсонгүй" : "Ачаалж байна…"}
        description={
          e
            ? `${formatDate(e.startsAt)} · ${e.venue.name} · Худалдсан тасалбарууд`
            : (event.error ?? "")
        }
        action={
          <Button asChild variant="outline" className="bg-background h-9 gap-2 rounded-md px-4">
            <Link href="/admin/events">
              <ArrowLeft /> Тасалбар руу буцах
            </Link>
          </Button>
        }
      />

      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="text-muted-foreground text-sm">
          {e && (
            <>
              Нийт зарагдсан: <SoldCell sold={e.sold.total} capacity={capacity} /> · Орлого:{" "}
              <span className="text-foreground font-medium">{formatPrice(e.stats.revenue)}</span>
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
        emptyText="Энэ тоглолтод тасалбар зарагдаагүй байна"
      />
      {tickets.data && (
        <AdminPagination page={tickets.data.meta.page} pages={tickets.data.meta.pages} />
      )}

      <ConfirmDeleteDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Тасалбар устгах уу?"
        description={`${deleting?.buyerName ?? ""}-ийн ${deleting?.quantity ?? ""} ширхэг тасалбар устна.`}
        onConfirm={async () => {
          if (!deleting) return;
          await deleteTicket(deleting.id);
          tickets.reload();
          event.reload();
        }}
      />
    </>
  );
}
