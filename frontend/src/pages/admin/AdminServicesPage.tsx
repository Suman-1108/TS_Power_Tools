import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import {
  ConfirmModal,
  EmptyState,
  ErrorState,
  SafeImage,
  TableSkeleton,
} from '@/components/common';
import { useDocumentTitle } from '@/hooks';
import type { ServiceItem } from '@/interfaces';
import { serviceItemService } from '@/services';
import { extractApiErrorMessage } from '@/utils/error';
import { slugify } from '@/utils/formatters';

const serviceSchema = z.object({
  title: z.string().trim().min(2, 'Service title is required'),
  slug: z.string().trim().min(2, 'Slug is required'),
  shortDescription: z.string().trim().min(5, 'Short summary is required'),
  description: z.string().trim().min(10, 'Detailed description is required'),
  highlightsText: z.string().optional(),
  isActive: z.boolean(),
});

type ServiceFormValues = z.infer<typeof serviceSchema>;

export function AdminServicesPage() {
  useDocumentTitle('Services Management');

  const [services, setServices] = useState<ServiceItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ServiceItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      title: '',
      slug: '',
      shortDescription: '',
      description: '',
      highlightsText: '',
      isActive: true,
    },
  });

  const watchedTitle = watch('title');

  const fetchServices = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await serviceItemService.getAdminServices({ limit: 50 });
      setServices(res.items);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load services.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchServices();
  }, [fetchServices]);

  const openCreate = () => {
    setEditing(null);
    setImageFile(null);
    reset({
      title: '',
      slug: '',
      shortDescription: '',
      description: '',
      highlightsText: '',
      isActive: true,
    });
    setModalOpen(true);
  };

  const openEdit = (service: ServiceItem) => {
    setEditing(service);
    setImageFile(null);
    reset({
      title: service.title,
      slug: service.slug,
      shortDescription: service.shortDescription,
      description: service.description,
      highlightsText: (service.highlights || []).join('\n'),
      isActive: service.isActive,
    });
    setModalOpen(true);
  };

  const handleToggle = async (service: ServiceItem) => {
    try {
      await serviceItemService.toggleServiceStatus(service.id, !service.isActive);
      toast.success('Service status updated');
      void fetchServices();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to update status.'));
    }
  };

  const onSubmit = async (values: ServiceFormValues) => {
    const formData = new FormData();
    formData.append('title', values.title);
    formData.append('slug', values.slug);
    formData.append('shortDescription', values.shortDescription);
    formData.append('description', values.description);
    formData.append('isActive', String(values.isActive));

    const highlights = (values.highlightsText || '')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    formData.append('highlights', JSON.stringify(highlights));
    if (imageFile) formData.append('image', imageFile);

    try {
      if (editing) {
        await serviceItemService.updateService(editing.id, formData);
        toast.success('Service updated');
      } else {
        await serviceItemService.createService(formData);
        toast.success('Service created');
      }
      setModalOpen(false);
      void fetchServices();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to save service.'));
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await serviceItemService.deleteService(deleteTarget.id);
      toast.success('Service deleted');
      setDeleteTarget(null);
      void fetchServices();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to delete service.'));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-[#073B28]">
            Services Management
          </h2>
          <p className="text-sm text-[#05271D]/70">
            Manage Equipment Sales, Spare Parts, Grass Cutting, Maintenance, and
            Repair services.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[#43B02A] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#168A3D]"
        >
          <Plus className="h-4 w-4" />
          Add Service
        </button>
      </div>

      {isLoading ? (
        <TableSkeleton rows={5} />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void fetchServices()} />
      ) : services.length === 0 ? (
        <EmptyState
          title="No services configured"
          description="Add your workshop and field services to display them on the website."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {services.map((svc) => (
            <div
              key={svc.id}
              className="flex flex-col justify-between rounded-2xl border border-[#073B28]/10 bg-white p-5 shadow-xs"
            >
              <div className="flex items-start gap-4">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#F5F8F4]">
                  <SafeImage
                    src={svc.imageUrl}
                    alt={svc.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-bold text-[#073B28]">
                      {svc.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => void handleToggle(svc)}
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        svc.isActive
                          ? 'bg-[#43B02A]/15 text-[#168A3D]'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {svc.isActive ? 'Enabled' : 'Disabled'}
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-[#05271D]/75 line-clamp-2">
                    {svc.shortDescription}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex justify-end gap-2 border-t border-[#073B28]/10 pt-3">
                <button
                  type="button"
                  onClick={() => openEdit(svc)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#073B28]/15 px-3 py-1.5 text-xs font-semibold text-[#073B28] hover:bg-[#073B28] hover:text-white"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(svc)}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-600 hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#05271D]/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#073B28]/15 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#073B28]/10 pb-4">
              <h3 className="font-display text-xl font-bold text-[#073B28]">
                {editing ? 'Edit Service' : 'Add Service'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-[#05271D]/60 hover:bg-[#073B28]/5"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#05271D]">
                    Service Title *
                  </label>
                  <input
                    type="text"
                    {...register('title')}
                    onBlur={() => {
                      if (!editing && watchedTitle) {
                        setValue('slug', slugify(watchedTitle), {
                          shouldValidate: true,
                        });
                      }
                    }}
                    className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
                  />
                  {errors.title && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.title.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#05271D]">
                    Slug *
                  </label>
                  <input
                    type="text"
                    {...register('slug')}
                    className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
                  />
                  {errors.slug && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.slug.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#05271D]">
                  Short Summary *
                </label>
                <input
                  type="text"
                  {...register('shortDescription')}
                  className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
                />
                {errors.shortDescription && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.shortDescription.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#05271D]">
                  Full Description *
                </label>
                <textarea
                  rows={3}
                  {...register('description')}
                  className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
                />
                {errors.description && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.description.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#05271D]">
                  Key Highlights (One per line)
                </label>
                <textarea
                  rows={3}
                  {...register('highlightsText')}
                  placeholder={'OEM Spare Replacement\nSame-Day Diagnostics'}
                  className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#05271D]">
                  Service Image (Optional)
                </label>
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-[#073B28]/25 bg-[#F5F8F4] px-4 py-3 text-xs font-semibold text-[#073B28]">
                  <Upload className="h-4 w-4 text-[#168A3D]" />
                  <span>{imageFile ? imageFile.name : 'Choose image file'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#073B28]">
                <input
                  type="checkbox"
                  {...register('isActive')}
                  className="h-4 w-4 accent-[#43B02A]"
                />
                <span>Enabled on Website</span>
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[#073B28]/20 px-4 py-2 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-xl bg-[#073B28] px-5 py-2 text-sm font-bold text-white disabled:opacity-60"
                >
                  {isSubmitting ? 'Saving...' : 'Save Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Service"
        description={`Delete "${deleteTarget?.title}"?`}
        isLoading={isDeleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
