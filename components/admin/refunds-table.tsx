"use client";

import { useState } from "react";
import type { TicketStatus, TicketWithEvent } from "@/lib/types";
import { listTickets } from "@/lib/api/tickets";
import { STATUS_LABEL, STATUSES } from "@/lib/constants";
import { formatPrice, formatShortDate } from "@/lib/format";
import { StatusBadge } from "@/components/account/status-badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useFetch } from "./use-fetch";
import { useUrlParams } from "./use-url-params";
import { PageHeading } from "./page-heading";
import { DataTable, type Column } from "./data-table";
import { AdminPagination } from "./admin-pagination";
import { RefundStatusDialog } from "./refund-status-dialog";

const DEFAULT_STATUS: TicketStatus = "REFUND_REQUESTED";
const ALL = "all";
// Requests first, then the other statuses.
const TABS: TicketStatus[] = [DEFAULT_STATUS, ...STATUSES.filter((s) => s !== DEFAULT_STATUS)];

/** /admin/refunds — "Хүсэлтүүд" (design 297:8034). ?status= picks the tab. */
export function RefundsTable() {
  const { params, update } = useUrlParams();
  const status = params.get("status") ?? DEFAULT_STATUS;
  const tickets = useFetch(listTickets, {
    status: status === ALL ? undefined : (status as TicketStatus),
    page: params.get("page") ?? undefined,
    sort: "createdAt",
    order: "desc",
    limit: 10,
  });
  const [selected, setSelected] = useState<TicketWithEvent | null>(null);

  const columns: Column<TicketWithEvent>[] = [
    {
      key: "event",
      header: "Тоглолтын нэр",
      cell: (t) => (
        <span className="block max-w-[180px] truncate font-semibold" title={t.event.title}>
          {t.event.title}
        </span>
      ),
    },
    {
      key: "bank",
      header: "Дансны мэдээлэл",
      cell: (t) => (t.refundBank ? `${t.refundBank}: ${t.refundAccount ?? ""}` : "—"),
    },
    { key: "buyer", header: "Эзэмшигчийн нэр", cell: (t) => t.buyerName },
    {
      key: "amount",
      header: "Шилжүүлэх дүн",
      className: "text-right",
      cell: (t) => formatPrice(t.unitPrice * t.quantity),
    },
    {
      key: "date",
      header: "Хүсэлт ирсэн огноо",
      className: "text-right",
      cell: (t) => formatShortDate(t.createdAt).replace(".", "/"),
    },
    {
      key: "status",
      header: "Төлөв",
      className: "text-right",
      cell: (t) =>
        t.status === "REFUND_REQUESTED" ? (
          <Button variant="outline" className="h-9 rounded-md px-3" onClick={() => setSelected(t)}>
            дуусгах
          </Button>
        ) : (
          <StatusBadge status={t.status} />
        ),
    },
  ];

  return (
    <>
      <PageHeading title="Хүсэлтүүд" description="Ирсэн цуцлах хүсэлтүүд" />

      <Tabs
        value={status}
        onValueChange={(v) => update({ status: v === DEFAULT_STATUS ? null : v })}
      >
        <TabsList className="bg-background mb-6 h-9 border">
          {TABS.map((s) => (
            <TabsTrigger key={s} value={s} className="px-3">
              {STATUS_LABEL[s]}
            </TabsTrigger>
          ))}
          <TabsTrigger value={ALL} className="px-3">
            Бүгд
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <DataTable
        columns={columns}
        rows={tickets.data?.data}
        rowKey={(t) => t.id}
        loading={tickets.loading}
        error={tickets.error}
        emptyText="Хүсэлт алга байна"
      />
      {tickets.data && (
        <AdminPagination page={tickets.data.meta.page} pages={tickets.data.meta.pages} />
      )}

      <RefundStatusDialog
        ticket={selected}
        onOpenChange={(open) => !open && setSelected(null)}
        onSaved={tickets.reload}
      />
    </>
  );
}
