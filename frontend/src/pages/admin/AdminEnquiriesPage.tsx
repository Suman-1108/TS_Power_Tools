import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, Mail, Phone, Search, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { FaWhatsapp } from 'react-icons/fa';
import { z } from 'zod';
import {
  ConfirmModal,
  EmptyState,
  ErrorState,
  Pagination,
  TableSkeleton,
} from '@/components/common';
import { ENQUIRY_STATUSES } from '@/config/constants';
import { useDebounce, useDocumentTitle } from '@/hooks';
import type { Enquiry, EnquiryStatus, PaginationMeta } from '@/interfaces';
import { enquiryService } from '@/services';
import { extractApiErrorMessage } from '@/utils/error';
import { formatDateTime } from '@/utils/formatters';
import { buildWhatsAppUrl } from '@/utils/whatsapp';
import { getEnquiryStatusBadgeClass } from './AdminDashboardPage';

const updateEnquirySchema = z.object({
  status: z.enum(['New', 'Contacted', 'In Progress', 'Completed']),
  internalNotes: z.string().optional(),
});

type UpdateEnquiryValues = z.infer<typeof updateEnquirySchema>;

export function AdminEnquiriesPage() {
  useDocumentTitle('Customer Enquiries');

  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 15,
    total: 0,
    totalPages: 1,
  });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<EnquiryStatus | ''>('');
  const debouncedSearch = useDebounce(search, 350);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Enquiry | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<UpdateEnquiryValues>({
    resolver: zodResolver(updateEnquirySchema),
  });

  const [reloadCount, setReloadCount] = useState(0);

  const fetchEnquiries = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadCount((c) => c + 1);
  }, []);

  useEffect(() => {
    let active = true;
    enquiryService
      .getEnquiries({
        page,
        limit: 15,
        status: statusFilter,
        search: debouncedSearch || undefined,
      })
      .then((res) => {
        if (!active) return;
        setEnquiries(res.items);
        setPagination(res.pagination);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          extractApiErrorMessage(err, 'Unable to load customer enquiries.')
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, statusFilter, debouncedSearch, reloadCount]);

  const openEnquiryDetail = (enquiry: Enquiry) => {
    setSelectedEnquiry(enquiry);
    reset({
      status: enquiry.status,
      internalNotes: enquiry.internalNotes || '',
    });
  };

  const onSubmitUpdate = async (values: UpdateEnquiryValues) => {
    if (!selectedEnquiry) return;
    try {
      await enquiryService.updateEnquiry(selectedEnquiry.id, {
        status: values.status,
        internalNotes: values.internalNotes,
      });
      toast.success('Enquiry status & notes saved');
      setSelectedEnquiry(null);
      void fetchEnquiries();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to update enquiry.'));
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await enquiryService.deleteEnquiry(deleteTarget.id);
      toast.success('Enquiry deleted');
      setDeleteTarget(null);
      void fetchEnquiries();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to delete enquiry.'));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-extrabold text-[#073B28]">
          Customer Enquiries
        </h2>
        <p className="text-sm text-[#05271D]/70">
          Review incoming customer enquiries, update status, and record internal
          follow-up notes.
        </p>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-[#073B28]/10 bg-white p-4 sm:grid-cols-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#05271D]/45" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search customer, phone, or product..."
            className="w-full rounded-xl border border-[#073B28]/15 bg-[#F5F8F4] py-2.5 pr-3 pl-9 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as EnquiryStatus | '');
            setPage(1);
          }}
          className="rounded-xl border border-[#073B28]/15 bg-[#F5F8F4] px-3 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
        >
          <option value="">All Statuses</option>
          {ENQUIRY_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <TableSkeleton rows={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void fetchEnquiries()} />
      ) : enquiries.length === 0 ? (
        <EmptyState
          title="No enquiries matching your filter"
          description="Customer enquiries from the website contact, product, and service forms appear here."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#073B28]/10 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F5F8F4] text-xs uppercase tracking-wider text-[#05271D]/60">
                <tr>
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Product / Service</th>
                  <th className="px-4 py-3 font-semibold">Message</th>
                  <th className="px-4 py-3 font-semibold">Enquiry Date</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#073B28]/10">
                {enquiries.map((enquiry) => (
                  <tr key={enquiry.id} className="hover:bg-[#F5F8F4]/60">
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#073B28]">
                        {enquiry.customerName}
                      </p>
                      <p className="text-xs text-[#05271D]/70">{enquiry.phone}</p>
                      {enquiry.email && (
                        <p className="text-xs text-[#05271D]/55">
                          {enquiry.email}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-[#073B28]">
                      {enquiry.productOrService}
                    </td>
                    <td className="max-w-xs px-4 py-3 text-xs text-[#05271D]/75">
                      <p className="line-clamp-2">{enquiry.message}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#05271D]/65 whitespace-nowrap">
                      {formatDateTime(enquiry.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${getEnquiryStatusBadgeClass(
                          enquiry.status
                        )}`}
                      >
                        {enquiry.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEnquiryDetail(enquiry)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#073B28]/15 px-2.5 py-1.5 text-xs font-bold text-[#073B28] hover:bg-[#073B28] hover:text-white"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Manage
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(enquiry)}
                          className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-600 hover:text-white"
                          aria-label="Delete enquiry"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 pb-4">
            <Pagination pagination={pagination} onPageChange={setPage} />
          </div>
        </div>
      )}

      {/* Detail & Status Update Modal */}
      {selectedEnquiry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#05271D]/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl border border-[#073B28]/15 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#073B28]/10 pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#168A3D]">
                  Enquiry Details
                </p>
                <h3 className="font-display text-xl font-bold text-[#073B28]">
                  {selectedEnquiry.customerName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEnquiry(null)}
                className="rounded-lg p-1.5 text-[#05271D]/60 hover:bg-[#073B28]/5"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 rounded-xl bg-[#F5F8F4] p-4 text-sm">
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <a
                  href={`tel:${selectedEnquiry.phone}`}
                  className="inline-flex items-center gap-1.5 font-bold text-[#073B28] hover:underline"
                >
                  <Phone className="h-3.5 w-3.5 text-[#168A3D]" />
                  {selectedEnquiry.phone}
                </a>
                {selectedEnquiry.email && (
                  <a
                    href={`mailto:${selectedEnquiry.email}`}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#073B28] hover:underline"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#C69A48]" />
                    {selectedEnquiry.email}
                  </a>
                )}
                <a
                  href={buildWhatsAppUrl(
                    `Hello ${selectedEnquiry.customerName}, regarding your enquiry at T.S Power Tools for "${selectedEnquiry.productOrService}": `,
                    selectedEnquiry.phone
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-[#43B02A] px-2.5 py-1 text-xs font-bold text-white"
                >
                  <FaWhatsapp className="h-3.5 w-3.5" />
                  Reply on WhatsApp
                </a>
              </div>

              <div>
                <p className="text-xs font-bold text-[#05271D]/60">
                  Product / Service:
                </p>
                <p className="font-semibold text-[#073B28]">
                  {selectedEnquiry.productOrService}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold text-[#05271D]/60">Message:</p>
                <p className="whitespace-pre-line text-xs leading-relaxed text-[#05271D]/85">
                  {selectedEnquiry.message}
                </p>
              </div>
            </div>

            <form
              onSubmit={handleSubmit(onSubmitUpdate)}
              className="mt-5 space-y-4"
            >
              <div>
                <label className="mb-1 block text-xs font-bold text-[#05271D]">
                  Enquiry Status
                </label>
                <select
                  {...register('status')}
                  className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
                >
                  {ENQUIRY_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#05271D]">
                  Internal Notes (Admin Only)
                </label>
                <textarea
                  rows={3}
                  {...register('internalNotes')}
                  placeholder="Add call summary, quote shared, or next follow-up date..."
                  className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedEnquiry(null)}
                  className="rounded-xl border border-[#073B28]/20 px-4 py-2 text-sm font-semibold"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-xl bg-[#073B28] px-5 py-2 text-sm font-bold text-white disabled:opacity-60"
                >
                  {isSubmitting ? 'Saving...' : 'Update Enquiry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Enquiry"
        description={`Delete enquiry from "${deleteTarget?.customerName}"?`}
        isLoading={isDeleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
