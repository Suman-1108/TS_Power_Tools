import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { PaginationMeta } from '@/interfaces';

interface PaginationProps {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
}

export function Pagination({ pagination, onPageChange }: PaginationProps) {
  const { page, totalPages, total } = pagination;
  if (totalPages <= 1) return null;

  const pages: number[] = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, page + 2);
  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }

  return (
    <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-[#073B28]/10 pt-5 sm:flex-row">
      <p className="text-sm text-[#05271D]/70">
        Page <span className="font-semibold text-[#073B28]">{page}</span> of{' '}
        <span className="font-semibold text-[#073B28]">{totalPages}</span> ({total}{' '}
        total)
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#073B28]/15 bg-white text-[#073B28] transition hover:bg-[#073B28]/5 disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {start > 1 && (
          <>
            <button
              type="button"
              onClick={() => onPageChange(1)}
              className="inline-flex h-9 min-w-[2.25rem] items-center justify-center rounded-lg border border-[#073B28]/15 bg-white px-2 text-sm font-medium text-[#073B28] hover:bg-[#073B28]/5"
            >
              1
            </button>
            {start > 2 && <span className="px-1 text-[#05271D]/40">...</span>}
          </>
        )}

        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            className={`inline-flex h-9 min-w-[2.25rem] items-center justify-center rounded-lg px-2.5 text-sm font-semibold transition ${
              p === page
                ? 'bg-[#073B28] text-white shadow-sm'
                : 'border border-[#073B28]/15 bg-white text-[#073B28] hover:bg-[#073B28]/5'
            }`}
          >
            {p}
          </button>
        ))}

        {end < totalPages && (
          <>
            {end < totalPages - 1 && (
              <span className="px-1 text-[#05271D]/40">...</span>
            )}
            <button
              type="button"
              onClick={() => onPageChange(totalPages)}
              className="inline-flex h-9 min-w-[2.25rem] items-center justify-center rounded-lg border border-[#073B28]/15 bg-white px-2 text-sm font-medium text-[#073B28] hover:bg-[#073B28]/5"
            >
              {totalPages}
            </button>
          </>
        )}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#073B28]/15 bg-white text-[#073B28] transition hover:bg-[#073B28]/5 disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
