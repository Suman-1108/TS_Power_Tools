import { AlertTriangle, Inbox, Loader2, RefreshCw } from 'lucide-react';
import type { ReactNode } from 'react';

export function PageLoader({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 py-12">
      <Loader2 className="h-9 w-9 animate-spin text-[#43B02A]" />
      <p className="text-sm font-medium text-[#05271D]/70">{label}</p>
    </div>
  );
}

export function CardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-2xl border border-[#073B28]/10 bg-white p-4 shadow-sm"
        >
          <div className="h-48 w-full animate-pulse rounded-xl bg-[#073B28]/10" />
          <div className="mt-4 h-4 w-24 animate-pulse rounded bg-[#073B28]/10" />
          <div className="mt-2 h-6 w-3/4 animate-pulse rounded bg-[#073B28]/15" />
          <div className="mt-3 h-4 w-full animate-pulse rounded bg-[#073B28]/10" />
          <div className="mt-5 flex gap-2">
            <div className="h-10 flex-1 animate-pulse rounded-lg bg-[#073B28]/10" />
            <div className="h-10 flex-1 animate-pulse rounded-lg bg-[#43B02A]/20" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3 rounded-xl border border-[#073B28]/10 bg-white p-4">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="flex items-center gap-4 border-b border-[#073B28]/5 pb-3 last:border-b-0 last:pb-0"
        >
          <div className="h-10 w-10 animate-pulse rounded-lg bg-[#073B28]/10" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-1/3 animate-pulse rounded bg-[#073B28]/15" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-[#073B28]/10" />
          </div>
          <div className="h-7 w-20 animate-pulse rounded-full bg-[#073B28]/10" />
        </div>
      ))}
    </div>
  );
}

export function ErrorState({
  title = 'Could not load data',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50/70 px-6 py-10 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h3 className="mt-4 font-display text-lg font-bold text-[#05271D]">
        {title}
      </h3>
      <p className="mt-1 max-w-md text-sm text-[#05271D]/75">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#073B28] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#05271D]"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#073B28]/20 bg-white/80 px-6 py-12 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#073B28]/5 text-[#073B28]">
        <Inbox className="h-7 w-7" />
      </div>
      <h3 className="mt-4 font-display text-lg font-bold text-[#05271D]">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-[#05271D]/70">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
