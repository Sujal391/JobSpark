import React, { useState, useMemo } from "react";
import {
  Table as ShadcnTable,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
} from "../../src/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
} from "../../src/components/ui/pagination";
import { Button } from "../../src/components/ui/button";
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  flexRender,
  ColumnDef,
} from "@tanstack/react-table";
import { cn } from "@/lib/utils";

// Column type
export type TableColumn<T> = {
  key: keyof T;
  label: string;
  sortable?: boolean;
  render?: (row: T) => React.ReactNode;
};

// Pagination type
export type TablePagination = {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
};

// Table props
export type TableProps<T> = {
  columns: TableColumn<T>[];
  data: T[];
  pagination?: TablePagination | null;
  caption?: React.ReactNode;
  className?: string;
  sorting?: any[];
  onSortingChange?: (updater: any[] | ((old: any[]) => any[])) => void;
  loading?: boolean;
  loadingContent?: React.ReactNode;
  headerRowClassName?: string;
  headerCellClassName?: string;
  bodyCellClassName?: string;
};

function Table<T>({
  columns = [],
  data = [],
  pagination = null,
  caption = null,
  className = "",
  sorting = [],
  onSortingChange,
  loading = false,
  loadingContent = null,
  headerRowClassName = "",
  headerCellClassName = "",
  bodyCellClassName = "",
}: TableProps<T>) {
  // Map our TableColumn<T> to TanStack ColumnDef<T>
  const tanstackColumns = useMemo<ColumnDef<T, any>[]>(
    () =>
      columns.map((col) => ({
        accessorKey: col.key as string,
        header: col.label,
        cell: col.render
          ? (info) => col.render!(info.row.original)
          : (info) => String(info.getValue()),
        enableSorting: col.sortable ?? false,
      })),
    [columns]
  );

  const table = useReactTable({
    data,
    columns: tanstackColumns,
    state: { sorting },
    onSortingChange,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    manualPagination: !!pagination,
    pageCount: pagination
      ? Math.ceil(pagination.total / pagination.pageSize)
      : undefined,
  });

  // Pagination logic (client-side fallback)
  const page = pagination?.page || 1;
  const pageSize = pagination?.pageSize || data.length;
  const total = pagination?.total || data.length;
  const paginatedRows = pagination
    ? table.getPaginationRowModel().rows
    : table.getRowModel().rows;

  // Helper function for smart pagination with ellipsis
  function getPaginationRange(current: number, totalPages: number, delta = 1) {
    const range: (number | string)[] = [];
    const left = Math.max(2, current - delta);
    const right = Math.min(totalPages - 1, current + delta);

    range.push(1);
    if (left > 2) range.push("ellipsis-left");

    for (let i = left; i <= right; i++) {
      range.push(i);
    }

    if (right < totalPages - 1) range.push("ellipsis-right");
    if (totalPages > 1) range.push(totalPages);

    return range;
  }

  return (
    <div>
      <div className={className}>
        <ShadcnTable>
          {caption && <TableCaption>{caption}</TableCaption>}
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
                             <TableRow
                 key={headerGroup.id}
                 className={cn("bg-gray-700/50 border-gray-500 hover:bg-gray-700/30", headerRowClassName)}
               >
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    onClick={
                      header.column.getCanSort()
                        ? header.column.getToggleSortingHandler()
                        : undefined
                    }
                    style={{
                      cursor: header.column.getCanSort()
                        ? "pointer"
                        : undefined,
                    }}
                    className={cn("text-white h-12 px-4 py-3 uppercase", headerCellClassName)}
                  >
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext()
                    )}
                    {header.column.getCanSort() && (
                      <span>
                        {header.column.getIsSorted() === "asc"
                          ? " ▲"
                          : header.column.getIsSorted() === "desc"
                          ? " ▼"
                          : ""}
                      </span>
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow className="border-gray-500">
                <TableCell
                  colSpan={columns.length}
                  className="text-center text-white"
                >
                  {loadingContent ?? "Loading..."}
                </TableCell>
              </TableRow>
            ) : paginatedRows.length === 0 ? (
              <TableRow className="border-gray-500">
                <TableCell
                  colSpan={columns.length}
                  className="text-center text-white"
                >
                  No data found
                </TableCell>
              </TableRow>
            ) : (
              paginatedRows.map((row) => (
                <TableRow
                  key={row.id}
                  className="hover:bg-gray-700/30 border-gray-500"
                >
                  {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className={cn("text-white p-4", bodyCellClassName)}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </ShadcnTable>
      </div>
      {pagination && total > pageSize && (
        <div className="mt-4">
          <Pagination>
            <PaginationContent>
              <PaginationItem
                className={cn(
                  "bg-white rounded-md",
                  page === 1
                    ? "opacity-50 cursor-not-allowed"
                    : "cursor-pointer"
                )}
              >
                <PaginationPrevious
                  onClick={
                    page === 1
                      ? undefined
                      : () => pagination.onPageChange(Math.max(1, page - 1))
                  }
                  aria-disabled={page === 1}
                  tabIndex={page === 1 ? -1 : 0}
                />
              </PaginationItem>
              {getPaginationRange(page, Math.ceil(total / pageSize)).map(
                (item, idx) => {
                  if (typeof item === "string" && item.startsWith("ellipsis")) {
                    return (
                      <PaginationItem key={item + idx}>
                        <PaginationEllipsis className="text-white" />
                      </PaginationItem>
                    );
                  }
                  return (
                    <PaginationItem
                      key={item}
                      className={cn("rounded-md cursor-pointer")}
                    >
                      <PaginationLink
                        isActive={page === item}
                        onClick={() => pagination.onPageChange(Number(item))}
                        className={cn(
                          page === item ? "bg-white" : "bg-gray-700 text-white"
                        )}
                      >
                        {item}
                      </PaginationLink>
                    </PaginationItem>
                  );
                }
              )}
              <PaginationItem
                className={cn(
                  "bg-white rounded-md",
                  page === Math.ceil(total / pageSize)
                    ? "opacity-50 cursor-not-allowed"
                    : "cursor-pointer"
                )}
              >
                <PaginationNext
                  onClick={
                    page === Math.ceil(total / pageSize)
                      ? undefined
                      : () =>
                          pagination.onPageChange(
                            Math.min(Math.ceil(total / pageSize), page + 1)
                          )
                  }
                  aria-disabled={page === Math.ceil(total / pageSize)}
                  tabIndex={page === Math.ceil(total / pageSize) ? -1 : 0}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  );
}

export default Table;
