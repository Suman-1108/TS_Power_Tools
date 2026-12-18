import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  BellDot,
  CheckCircle2,
  FolderTree,
  MessageSquareText,
  Package,
  RefreshCw,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  EmptyState,
  ErrorState,
  PageLoader,
  SafeImage,
} from '@/components/common';
import {
  AvailabilityBadge,
  getProductPrimaryImage,
} from '@/components/products/ProductCard';
import { useDocumentTitle } from '@/hooks';
import type { DashboardOverview, EnquiryStatus } from '@/interfaces';
import { dashboardService } from '@/services';
import { extractApiErrorMessage } from '@/utils/error';
import { formatDate } from '@/utils/formatters';

export function getEnquiryStatusBadgeClass(status: EnquiryStatus): string {
  switch (status) {
    case 'New':
      return 'bg-[#C69A48]/20 text-[#8A641E]';
    case 'Contacted':
      return 'bg-blue-100 text-blue-700';
    case 'In Progress':
      return 'bg-amber-100 text-amber-800';
    case 'Completed':
      return 'bg-[#43B02A]/15 text-[#168A3D]';
    default:
      return 'bg-gray-100 text-gray-700';
  }
}

export function AdminDashboardPage() {
  useDocumentTitle('Admin Dashboard');

  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [reloadCount, setReloadCount] = useState(0);

  const fetchOverview = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadCount((c) => c + 1);
  }, []);

  useEffect(() => {
    let active = true;
    dashboardService
      .getOverview()
      .then((data) => {
        if (!active) return;
        setOverview(data);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          extractApiErrorMessage(
            err,
            'Unable to load real-time dashboard statistics from the backend.'
          )
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadCount]);

  if (isLoading) {
    return <PageLoader label="Loading dashboard metrics..." />;
  }

  if (error || !overview) {
    return (
      <ErrorState
        title="Dashboard Data Unavailable"
        message={error || 'Could not retrieve dashboard metrics.'}
        onRetry={() => void fetchOverview()}
      />
    );
  }

  const { stats, recentEnquiries, recentProducts } = overview;

  const statCards = [
    {
      label: 'Total Products',
      value: stats.totalProducts,
      icon: Package,
      accent: 'bg-[#073B28] text-white',
      to: '/admin/products',
    },
    {
      label: 'Active Products',
      value: stats.activeProducts,
      icon: CheckCircle2,
      accent: 'bg-[#43B02A]/15 text-[#168A3D]',
      to: '/admin/products',
    },
    {
      label: 'Total Categories',
      value: stats.totalCategories,
      icon: FolderTree,
      accent: 'bg-[#073B28]/10 text-[#073B28]',
      to: '/admin/categories',
    },
    {
      label: 'Total Brands',
      value: stats.totalBrands,
      icon: Award,
      accent: 'bg-[#C69A48]/20 text-[#8A641E]',
      to: '/admin/brands',
    },
    {
      label: 'Total Enquiries',
      value: stats.totalEnquiries,
      icon: MessageSquareText,
      accent: 'bg-blue-100 text-blue-700',
      to: '/admin/enquiries',
    },
    {
      label: 'New Enquiries',
      value: stats.newEnquiries,
      icon: BellDot,
      accent: 'bg-red-100 text-red-700',
      to: '/admin/enquiries',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-[#073B28]">
            Business Overview
          </h2>
          <p className="text-sm text-[#05271D]/70">
            Live metrics fetched directly from your MongoDB database.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void fetchOverview()}
          className="inline-flex items-center gap-2 rounded-xl border border-[#073B28]/15 bg-white px-4 py-2 text-xs font-bold text-[#073B28] transition hover:bg-[#073B28]/5"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="rounded-2xl border border-[#073B28]/10 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-[#43B02A] hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-4 font-display text-3xl font-extrabold text-[#073B28]">
                {card.value}
              </p>
              <p className="mt-1 text-xs font-semibold text-[#05271D]/65">
                {card.label}
              </p>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Recent Enquiries */}
        <section className="rounded-2xl border border-[#073B28]/10 bg-white p-5 shadow-xs xl:col-span-7">
          <div className="flex items-center justify-between border-b border-[#073B28]/10 pb-4">
            <h3 className="font-display text-lg font-bold text-[#073B28]">
              Recent Enquiries
            </h3>
            <Link
              to="/admin/enquiries"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#168A3D] hover:text-[#073B28]"
            >
              <span>Manage All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentEnquiries.length === 0 ? (
            <div className="py-6">
              <EmptyState
                title="No enquiries yet"
                description="Customer enquiries submitted via the website will appear here."
              />
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#073B28]/10 text-xs uppercase tracking-wider text-[#05271D]/55">
                    <th className="py-2.5 pr-3 font-semibold">Customer</th>
                    <th className="py-2.5 pr-3 font-semibold">Product / Service</th>
                    <th className="py-2.5 pr-3 font-semibold">Date</th>
                    <th className="py-2.5 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#073B28]/10">
                  {recentEnquiries.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F5F8F4]/70">
                      <td className="py-3 pr-3">
                        <p className="font-semibold text-[#073B28]">
                          {item.customerName}
                        </p>
                        <p className="text-xs text-[#05271D]/60">{item.phone}</p>
                      </td>
                      <td className="py-3 pr-3 text-xs font-medium text-[#05271D]/85">
                        {item.productOrService}
                      </td>
                      <td className="py-3 pr-3 text-xs text-[#05271D]/65 whitespace-nowrap">
                        {formatDate(item.createdAt)}
                      </td>
                      <td className="py-3">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${getEnquiryStatusBadgeClass(
                            item.status
                          )}`}
                        >
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Recent Products */}
        <section className="rounded-2xl border border-[#073B28]/10 bg-white p-5 shadow-xs xl:col-span-5">
          <div className="flex items-center justify-between border-b border-[#073B28]/10 pb-4">
            <h3 className="font-display text-lg font-bold text-[#073B28]">
              Recent Products
            </h3>
            <Link
              to="/admin/products"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#168A3D] hover:text-[#073B28]"
            >
              <span>Manage Products</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentProducts.length === 0 ? (
            <div className="py-6">
              <EmptyState
                title="No products added yet"
                description="Add your first machine in Products Management."
              />
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {recentProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center gap-3 rounded-xl border border-[#073B28]/10 bg-[#F5F8F4]/70 p-3"
                >
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-white">
                    <SafeImage
                      src={getProductPrimaryImage(product)}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-[#073B28]">
                      {product.name}
                    </p>
                    <p className="truncate text-xs text-[#05271D]/65">
                      {product.brandName || '—'} • {product.model || 'No Model'}
                    </p>
                  </div>
                  <AvailabilityBadge status={product.availabilityStatus} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
