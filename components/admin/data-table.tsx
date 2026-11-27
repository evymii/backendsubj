"use client";

import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

export type Column<T> = {
  key: string;
  header: React.ReactNode;
  cell: (row: T) => React.ReactNode;
  /** Applied to both the header and the body cells (width, alignment…). */
  className?: string;
};

type Props<T> = {
  columns: Column<T>[];
  rows: T[] | undefined;
  rowKey: (row: T) => string | number;
  loading?: boolean;
  error?: string;
  emptyText?: string;
  skeletonRows?: number;
};

/**
 * The one table used by every admin page (design 297:9441): white box,
 * gray header text, 65px rows. Shows skeleton rows while loading.
 */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  loading,
  error,
  emptyText = "Мэдээлэл олдсонгүй",
  skeletonRows = 6,
}: Props<T>) {
  return (
    <div className="bg-background overflow-hidden rounded-md border">
      <Table className="text-base">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {columns.map((col) => (
              <TableHead
                key={col.key}
                className={cn("text-muted-foreground h-12 px-4 text-sm font-normal", col.className)}
              >
                {col.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <SkeletonRows columns={columns.length} rows={skeletonRows} />
          ) : error ? (
            <MessageRow columns={columns.length} className="text-destructive">
              {error}
            </MessageRow>
          ) : !rows || rows.length === 0 ? (
            <MessageRow columns={columns.length}>{emptyText}</MessageRow>
          ) : (
            rows.map((row) => (
              <TableRow key={rowKey(row)}>
                {columns.map((col) => (
                  <TableCell key={col.key} className={cn("h-[65px] px-4", col.className)}>
                    {col.cell(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

function MessageRow({
  columns,
  className,
  children,
}: {
  columns: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <TableRow className="hover:bg-transparent">
      <TableCell
        colSpan={columns}
        className={cn("text-muted-foreground h-32 text-center text-sm", className)}
      >
        {children}
      </TableCell>
    </TableRow>
  );
}

/** Gray bars shaped like real rows. */
export function SkeletonRows({ columns, rows }: { columns: number; rows: number }) {
  return Array.from({ length: rows }, (_, r) => (
    <TableRow key={r} className="hover:bg-transparent">
      {Array.from({ length: columns }, (_, c) => (
        <TableCell key={c} className="h-[65px] px-4">
          <Skeleton className={cn("h-4", c === 0 ? "w-28" : "w-14")} />
        </TableCell>
      ))}
    </TableRow>
  ));
}

/** 36px gray icon button used in the "Үйлдэл" column (also for <Link>s). */
export const rowActionClass =
  "bg-secondary hover:bg-border flex size-9 shrink-0 items-center justify-center rounded-md transition-colors [&_svg]:size-4";

export function RowAction({ className, ...props }: React.ComponentProps<"button">) {
  return <button type="button" className={cn(rowActionClass, className)} {...props} />;
}

/** "234/300" — sold in black, capacity in gray (design 297:9467). */
export function SoldCell({ sold, capacity }: { sold: number; capacity: number }) {
  return (
    <span className="tabular-nums">
      {sold}
      <span className="text-muted-foreground">/{capacity}</span>
    </span>
  );
}
