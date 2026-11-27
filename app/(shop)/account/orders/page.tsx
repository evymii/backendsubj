"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { OrderCard, OrderCardSkeleton } from "@/components/account/order-card";
import { CancelTicketDialog } from "@/components/account/cancel-ticket-dialog";
import { EmptyState } from "@/components/events/empty-state";
import { ApiErrorState } from "@/components/events/api-error-state";
import { PaginationBar } from "@/components/events/pagination-bar";
import { errorMessage } from "@/lib/api/client";
import { listTickets } from "@/lib/api/tickets";
import { useSession } from "@/lib/session";
import type { Paginated, TicketWithEvent } from "@/lib/types";

const LIMIT = 5;

type Result = { key: string; data?: Paginated<TicketWithEvent>; error?: string };

/** Order history (design 297:6930): tickets bought with the user's email. */
function OrdersList() {
  const { user } = useSession();
  const page = Math.max(1, Number(useSearchParams().get("page")) || 1);
  const email = user?.email ?? "";
  const [version, setVersion] = useState(0); // bump to reload after a cancel
  const [result, setResult] = useState<Result>({ key: "" });
  const [cancelling, setCancelling] = useState<TicketWithEvent | null>(null);

  // `key` identifies the request; while the stored result has another key we are loading.
  const key = `${email}|${page}|${version}`;
  const loading = result.key !== key;

  useEffect(() => {
    if (!email) return;
    let ignore = false;
    listTickets({ buyerEmail: email, page, limit: LIMIT, sort: "createdAt", order: "desc" })
      .then((data) => !ignore && setResult({ key, data }))
      .catch((error) => !ignore && setResult({ key, error: errorMessage(error) }));
    return () => {
      ignore = true;
    };
  }, [email, page, key]);

  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-2xl leading-8 font-semibold tracking-[-0.6px]">Захиалгын түүх</h1>

      {loading ? (
        Array.from({ length: 3 }, (_, i) => <OrderCardSkeleton key={i} />)
      ) : result.error ? (
        <ApiErrorState message={result.error} />
      ) : !result.data?.data.length ? (
        <EmptyState
          title="Захиалга алга байна"
          description={`${email} хаягаар захиалсан тасалбар олдсонгүй.`}
        />
      ) : (
        <>
          {result.data.data.map((ticket) => (
            <OrderCard key={ticket.id} ticket={ticket} onCancel={setCancelling} />
          ))}
          <PaginationBar
            page={result.data.meta.page}
            pages={result.data.meta.pages}
            hrefFor={(p) => `/account/orders?page=${p}`}
          />
        </>
      )}

      <CancelTicketDialog
        ticket={cancelling}
        onClose={() => setCancelling(null)}
        onDone={() => {
          setCancelling(null);
          setVersion((v) => v + 1);
        }}
      />
    </section>
  );
}

export default function OrdersPage() {
  return (
    // useSearchParams (the ?page= value) needs a Suspense boundary.
    <Suspense>
      <OrdersList />
    </Suspense>
  );
}
