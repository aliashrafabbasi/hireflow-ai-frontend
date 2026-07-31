"use client";

import { Button } from "@/components/ui";

export function Pagination({
  page,
  pageSize,
  total,
  onChange,
}: {
  page: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (total <= pageSize) return null;

  const safePage = Math.min(Math.max(1, page), totalPages);
  const from = (safePage - 1) * pageSize + 1;
  const to = Math.min(safePage * pageSize, total);

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
      <p className="text-xs text-muted">
        Showing {from}–{to} of {total}
      </p>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="ghost"
          className="px-3 py-1.5 text-xs"
          disabled={safePage <= 1}
          onClick={() => onChange(safePage - 1)}
        >
          Prev
        </Button>
        <span className="min-w-16 text-center text-sm text-muted">
          {safePage} / {totalPages}
        </span>
        <Button
          type="button"
          variant="ghost"
          className="px-3 py-1.5 text-xs"
          disabled={safePage >= totalPages}
          onClick={() => onChange(safePage + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}

export function pageSlice<T>(items: T[], page: number, pageSize: number) {
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
}
