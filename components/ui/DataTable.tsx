"use client";

import {
  Fragment,
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Loader2,
  RefreshCw,
  Search,
} from "lucide-react";
import Pagination from "@/components/ui/Pagination";

export type SortDirection = "asc" | "desc";

export type DataTableColumn<T> = {
  id: string;
  header: ReactNode;
  /** Used for default text rendering when `cell` is omitted. */
  accessor?: keyof T | ((row: T) => unknown);
  cell?: (row: T, index: number) => ReactNode;
  /** Value used for client-side sorting when different from accessor. */
  sortValue?: (row: T) => string | number | boolean | Date | null | undefined;
  sortable?: boolean;
  align?: "left" | "center" | "right";
  width?: number | string;
  minWidth?: number | string;
  maxWidth?: number | string;
  sticky?: "left" | "right";
  className?: string;
  headerClassName?: string;
};

export type DataTableSortState = {
  id: string;
  direction: SortDirection;
};

type DataTableProps<T> = {
  columns: DataTableColumn<T>[];
  data: T[];
  rowKey: (row: T) => string;

  /** `client` sorts current `data`. `server` only emits `onSortChange`. */
  sorting?: "client" | "server" | false;
  sort?: DataTableSortState | null;
  defaultSort?: DataTableSortState | null;
  onSortChange?: (sort: DataTableSortState | null) => void;

  /** `client` pages `data` locally. `server` uses `page`/`total`/`onPageChange`. */
  pagination?: "client" | "server" | false;
  page?: number;
  pageSize?: number;
  total?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
  noun?: string;

  title?: ReactNode;
  description?: ReactNode;
  toolbar?: ReactNode;
  /** Compact search input wired for controlled search UIs. */
  search?: {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
  };

  loading?: boolean;
  /** Soft loading when rows already exist (refresh / filter change). */
  refreshing?: boolean;
  onRefresh?: () => void;
  refreshLabel?: string;

  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  skeletonRows?: number;
  minTableWidth?: number | string;
  dense?: boolean;
  className?: string;
  tableClassName?: string;
  getRowClassName?: (row: T, index: number) => string | undefined;
};

function toCssSize(value: number | string | undefined): string | undefined {
  if (value == null) return undefined;
  return typeof value === "number" ? `${value}px` : value;
}

/**
 * Sticky + auto table layout ignore minWidth alone — content can grow the column.
 * Bound sticky columns with an explicit width/maxWidth so truncate works.
 */
function columnBoxStyle(column: DataTableColumn<unknown>): CSSProperties {
  const minWidth = toCssSize(column.minWidth);
  const width = toCssSize(column.width) ?? (column.sticky ? minWidth : undefined);
  const maxWidth =
    toCssSize(column.maxWidth) ??
    (column.sticky ? toCssSize(column.width) ?? minWidth : undefined);

  return {
    width,
    minWidth,
    maxWidth,
    ...(maxWidth || width ? { overflow: "hidden" } : null),
    ...stickyStyle(column.sticky),
  };
}

function readAccessor<T>(row: T, accessor: DataTableColumn<T>["accessor"]): unknown {
  if (accessor == null) return undefined;
  if (typeof accessor === "function") return accessor(row);
  return row[accessor];
}

function compareValues(a: unknown, b: unknown): number {
  if (a == null && b == null) return 0;
  if (a == null) return -1;
  if (b == null) return 1;

  if (typeof a === "number" && typeof b === "number") return a - b;
  if (typeof a === "boolean" && typeof b === "boolean") return Number(a) - Number(b);
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();

  return String(a).localeCompare(String(b), undefined, {
    numeric: true,
    sensitivity: "base",
  });
}

function alignClass(align: DataTableColumn<unknown>["align"] = "left") {
  if (align === "center") return "text-center";
  if (align === "right") return "text-right";
  return "text-left";
}

function stickyStyle(sticky?: "left" | "right"): CSSProperties | undefined {
  if (!sticky) return undefined;
  return {
    position: "sticky",
    [sticky]: 0,
    zIndex: 2,
  };
}

function SortIcon({
  active,
  direction,
}: {
  active: boolean;
  direction: SortDirection | null;
}) {
  if (!active || !direction) {
    return <ArrowUpDown className="h-3.5 w-3.5 opacity-45" aria-hidden />;
  }
  return direction === "asc" ? (
    <ArrowUp className="h-3.5 w-3.5 text-[#C4622D]" aria-hidden />
  ) : (
    <ArrowDown className="h-3.5 w-3.5 text-[#C4622D]" aria-hidden />
  );
}

function SkeletonRows({
  columns,
  rows,
  dense,
}: {
  columns: DataTableColumn<unknown>[];
  rows: number;
  dense?: boolean;
}) {
  return (
    <tbody className="divide-y divide-[#F0E8DF]">
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <tr key={`skeleton-${rowIndex}`}>
          {columns.map((column) => (
            <td
              key={column.id}
              className={`${dense ? "px-3 py-2.5" : "px-4 py-3.5 sm:px-5"} ${alignClass(column.align)}`}
              style={columnBoxStyle(column)}
            >
              <div className="mx-auto h-3.5 max-w-[9rem] animate-pulse rounded-full bg-[#EFE4D8]" />
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  );
}

/** Image + title (+ optional subtitle) cell used across restaurant tables. */
export function DataTableMediaCell({
  title,
  subtitle,
  image,
  fallback,
  size = "md",
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  image?: string | null;
  fallback?: string;
  size?: "sm" | "md";
}) {
  const dim = size === "sm" ? "h-8 w-8" : "h-10 w-10";
  const letter =
    fallback ||
    (typeof title === "string" ? title.trim().slice(0, 1).toUpperCase() : "?") ||
    "?";

  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <span
        className={`relative flex ${dim} shrink-0 overflow-hidden rounded-xl bg-[#F3E5DA] ring-1 ring-[#E8D9CC]`}
      >
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-xs font-bold text-[#9A4E28]">
            {letter}
          </span>
        )}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold text-[#1C1410]">{title}</span>
        {subtitle ? (
          <span className="mt-0.5 block truncate text-[11px] text-[#8A776C]">{subtitle}</span>
        ) : null}
      </span>
    </span>
  );
}

export function DataTableBadge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "success" | "warning" | "danger" | "brand";
}) {
  const tones = {
    neutral: "bg-[#F6F1EA] text-[#6B5A50]",
    success: "bg-[#E8F5EE] text-[#2F6B4F]",
    warning: "bg-[#FFF6E0] text-[#9A6B12]",
    danger: "bg-red-50 text-red-700",
    brand: "bg-[#FFF1E8] text-[#C4622D]",
  } as const;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export default function DataTable<T>({
  columns,
  data,
  rowKey,
  sorting = false,
  sort,
  defaultSort = null,
  onSortChange,
  pagination = false,
  page,
  pageSize = 25,
  total,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50, 100],
  noun = "results",
  title,
  description,
  toolbar,
  search,
  loading = false,
  refreshing = false,
  onRefresh,
  refreshLabel = "Refresh",
  emptyTitle = "No results",
  emptyDescription,
  emptyAction,
  skeletonRows = 6,
  minTableWidth = 720,
  dense = false,
  className = "",
  tableClassName = "",
  getRowClassName,
}: DataTableProps<T>) {
  const [internalSort, setInternalSort] = useState<DataTableSortState | null>(defaultSort);
  const [internalPage, setInternalPage] = useState(1);
  const [internalPageSize, setInternalPageSize] = useState(pageSize);

  const isSortControlled = sort !== undefined;
  const activeSort = isSortControlled ? sort ?? null : internalSort;

  const isServerPagination = pagination === "server";
  const isClientPagination = pagination === "client";
  const currentPage = isServerPagination ? page ?? 1 : isClientPagination ? internalPage : 1;
  const currentPageSize = isServerPagination ? pageSize : isClientPagination ? internalPageSize : data.length || pageSize;

  const sortedData = useMemo(() => {
    if (sorting !== "client" || !activeSort) return data;
    const column = columns.find((item) => item.id === activeSort.id);
    if (!column?.sortable) return data;

    const next = [...data];
    next.sort((left, right) => {
      const leftValue = column.sortValue
        ? column.sortValue(left)
        : readAccessor(left, column.accessor);
      const rightValue = column.sortValue
        ? column.sortValue(right)
        : readAccessor(right, column.accessor);
      const result = compareValues(leftValue, rightValue);
      return activeSort.direction === "asc" ? result : -result;
    });
    return next;
  }, [activeSort, columns, data, sorting]);

  const pagedData = useMemo(() => {
    if (!isClientPagination) return sortedData;
    const start = (currentPage - 1) * currentPageSize;
    return sortedData.slice(start, start + currentPageSize);
  }, [currentPage, currentPageSize, isClientPagination, sortedData]);

  const displayRows = isClientPagination || isServerPagination ? pagedData : sortedData;
  const totalRows = isServerPagination
    ? total ?? data.length
    : isClientPagination
      ? sortedData.length
      : data.length;

  const showPagination = pagination !== false && totalRows > 0;
  const softLoading = Boolean(refreshing || (loading && data.length > 0));
  const hardLoading = Boolean(loading && data.length === 0);
  const showEmpty = !loading && displayRows.length === 0;

  const handleSort = (column: DataTableColumn<T>) => {
    if (!column.sortable || !sorting) return;

    let next: DataTableSortState | null;
    if (!activeSort || activeSort.id !== column.id) {
      next = { id: column.id, direction: "desc" };
    } else if (activeSort.direction === "desc") {
      next = { id: column.id, direction: "asc" };
    } else {
      next = null;
    }

    if (!isSortControlled) setInternalSort(next);
    onSortChange?.(next);
    if (isClientPagination) setInternalPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    if (isServerPagination) onPageChange?.(nextPage);
    else setInternalPage(nextPage);
  };

  const handlePageSizeChange = (nextSize: number) => {
    if (isServerPagination) {
      onPageSizeChange?.(nextSize);
      return;
    }
    setInternalPageSize(nextSize);
    setInternalPage(1);
    onPageSizeChange?.(nextSize);
  };

  const hasHeader = Boolean(title || description || toolbar || search || onRefresh);

  return (
    <section
      className={`overflow-hidden rounded-[1.5rem] border border-[#E7DDD2] bg-white shadow-[0_8px_24px_rgba(28,20,16,0.04)] ${className}`}
    >
      {hasHeader ? (
        <div className="space-y-3 border-b border-[#F0E8DF] px-4 py-3.5 sm:px-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              {title ? (
                typeof title === "string" ? (
                  <h2 className="text-sm font-bold text-[#1C1410]">{title}</h2>
                ) : (
                  title
                )
              ) : null}
              {description ? (
                typeof description === "string" ? (
                  <p className="mt-0.5 text-xs text-[#6B5A50]">{description}</p>
                ) : (
                  description
                )
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {softLoading ? <Loader2 className="h-4 w-4 animate-spin text-[#C4622D]" /> : null}
              {onRefresh ? (
                <button
                  type="button"
                  onClick={onRefresh}
                  disabled={loading || refreshing}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[#E8D5C4] bg-[#FFFBF7] px-3 text-xs font-semibold text-[#6B5A50] transition hover:border-[#E0B896] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
                  {refreshLabel}
                </button>
              ) : null}
            </div>
          </div>

          {search || toolbar ? (
            <div
              className={
                search && toolbar
                  ? "flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between"
                  : "space-y-3"
              }
            >
              {search ? (
                <label className="relative block w-full max-w-md">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A99888]" />
                  <input
                    type="search"
                    value={search.value}
                    onChange={(event) => search.onChange(event.target.value)}
                    placeholder={search.placeholder || "Search…"}
                    className="h-10 w-full rounded-xl border border-[#E8D5C4] bg-[#FFFBF7] pl-9 pr-3 text-sm text-[#1C1410] outline-none transition placeholder:text-[#A99888] focus:border-[#C4622D]/50 focus:ring-2 focus:ring-[#C4622D]/15"
                  />
                </label>
              ) : null}
              {toolbar ? <div className="w-full min-w-0">{toolbar}</div> : null}
            </div>
          ) : null}
        </div>
      ) : null}

      {hardLoading ? (
        <div className="overflow-x-auto [scrollbar-width:thin]">
          <table
            className={`w-full border-collapse text-sm ${tableClassName}`}
            style={{ minWidth: toCssSize(minTableWidth), tableLayout: "fixed" }}
          >
            <thead className="border-b border-[#E7DDD2] bg-[#FBF8F4] text-[11px] font-semibold uppercase tracking-wide text-[#8A7568]">
              <tr>
                {columns.map((column) => (
                  <th
                    key={column.id}
                    className={`${dense ? "px-3 py-2.5" : "px-4 py-3.5 sm:px-5"} ${alignClass(column.align)} ${column.headerClassName || ""}`}
                    style={{
                      ...columnBoxStyle(column as DataTableColumn<unknown>),
                      background: column.sticky ? "#FBF8F4" : undefined,
                    }}
                  >
                    {column.header}
                  </th>
                ))}
              </tr>
            </thead>
            <SkeletonRows columns={columns as DataTableColumn<unknown>[]} rows={skeletonRows} dense={dense} />
          </table>
        </div>
      ) : showEmpty ? (
        <div className="px-4 py-16 text-center">
          <p className="text-base font-semibold text-[#1C1410]">{emptyTitle}</p>
          {emptyDescription ? (
            <p className="mx-auto mt-1.5 max-w-md text-sm text-[#6B5A50]">{emptyDescription}</p>
          ) : null}
          {emptyAction ? <div className="mt-5 flex justify-center">{emptyAction}</div> : null}
        </div>
      ) : (
        <Fragment>
          <div className={`overflow-x-auto [scrollbar-width:thin] ${softLoading ? "opacity-60" : ""}`}>
            <table
              className={`w-full border-collapse text-left text-sm ${tableClassName}`}
              style={{ minWidth: toCssSize(minTableWidth), tableLayout: "fixed" }}
            >
              <thead className="sticky top-0 z-[1] border-b border-[#E7DDD2] bg-[#FBF8F4] text-[11px] font-semibold uppercase tracking-wide text-[#8A7568]">
                <tr>
                  {columns.map((column) => {
                    const isActive = activeSort?.id === column.id;
                    const canSort = Boolean(sorting && column.sortable);
                    const headerContent = (
                      <span
                        className={`inline-flex items-center gap-1.5 ${
                          column.align === "right"
                            ? "justify-end"
                            : column.align === "center"
                              ? "justify-center"
                              : "justify-start"
                        }`}
                      >
                        <span>{column.header}</span>
                        {canSort ? (
                          <SortIcon
                            active={Boolean(isActive)}
                            direction={isActive ? activeSort?.direction ?? null : null}
                          />
                        ) : null}
                      </span>
                    );

                    return (
                      <th
                        key={column.id}
                        scope="col"
                        aria-sort={
                          isActive
                            ? activeSort?.direction === "asc"
                              ? "ascending"
                              : "descending"
                            : canSort
                              ? "none"
                              : undefined
                        }
                        className={`${dense ? "px-3 py-2.5" : "px-4 py-3.5 sm:px-5"} ${alignClass(column.align)} ${column.headerClassName || ""} ${
                          canSort ? "cursor-pointer select-none hover:text-[#1C1410]" : ""
                        }`}
                        style={{
                          ...columnBoxStyle(column as DataTableColumn<unknown>),
                          background: column.sticky ? "#FBF8F4" : undefined,
                          boxShadow:
                            column.sticky === "left"
                              ? "4px 0 12px rgba(28,20,16,0.04)"
                              : column.sticky === "right"
                                ? "-4px 0 12px rgba(28,20,16,0.04)"
                                : undefined,
                        }}
                        onClick={canSort ? () => handleSort(column) : undefined}
                        onKeyDown={
                          canSort
                            ? (event) => {
                                if (event.key === "Enter" || event.key === " ") {
                                  event.preventDefault();
                                  handleSort(column);
                                }
                              }
                            : undefined
                        }
                        tabIndex={canSort ? 0 : undefined}
                      >
                        {headerContent}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E8DF]">
                {displayRows.map((row, index) => {
                  const key = rowKey(row);
                  return (
                    <tr
                      key={key}
                      className={`group align-middle transition hover:bg-[#FFFBF7] ${getRowClassName?.(row, index) || ""}`}
                    >
                      {columns.map((column) => {
                        const value = readAccessor(row, column.accessor);
                        const content =
                          column.cell?.(row, index) ??
                          (value == null || value === "" ? "—" : String(value));

                        return (
                          <td
                            key={column.id}
                            className={`${dense ? "px-3 py-2.5" : "px-4 py-3.5 sm:px-5"} ${alignClass(column.align)} ${column.className || ""} ${
                              column.sticky ? "bg-white group-hover:bg-[#FFFBF7]" : ""
                            }`}
                            style={{
                              ...columnBoxStyle(column as DataTableColumn<unknown>),
                              boxShadow:
                                column.sticky === "left"
                                  ? "4px 0 12px rgba(28,20,16,0.04)"
                                  : column.sticky === "right"
                                    ? "-4px 0 12px rgba(28,20,16,0.04)"
                                    : undefined,
                            }}
                          >
                            {content}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {showPagination ? (
            <div className="border-t border-[#F0E8DF] p-3 sm:p-4">
              <Pagination
                page={currentPage}
                pageSize={currentPageSize}
                total={totalRows}
                disabled={loading || refreshing}
                noun={noun}
                pageSizeOptions={pageSizeOptions}
                onPageChange={handlePageChange}
                onPageSizeChange={
                  isServerPagination
                    ? onPageSizeChange
                      ? handlePageSizeChange
                      : undefined
                    : isClientPagination
                      ? handlePageSizeChange
                      : undefined
                }
              />
            </div>
          ) : null}
        </Fragment>
      )}
    </section>
  );
}
