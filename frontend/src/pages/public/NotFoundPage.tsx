import { ArrowLeft, Home } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDocumentTitle } from '@/hooks';

export function NotFoundPage() {
  useDocumentTitle('Page Not Found');

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <span className="rounded-full bg-[#C69A48]/20 px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-[#8A641E]">
        Error 404
      </span>
      <h1 className="mt-4 font-display text-4xl font-extrabold text-[#073B28]">
        Page Not Found
      </h1>
      <p className="mt-3 text-sm text-[#05271D]/75 sm:text-base">
        The page you are looking for does not exist or may have been moved.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl bg-[#073B28] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#05271D]"
        >
          <Home className="h-4 w-4" />
          Back to Home
        </Link>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 rounded-xl border border-[#073B28]/20 bg-white px-5 py-2.5 text-sm font-bold text-[#073B28] transition hover:bg-[#073B28]/5"
        >
          <ArrowLeft className="h-4 w-4" />
          Browse Products
        </Link>
      </div>
    </div>
  );
}
