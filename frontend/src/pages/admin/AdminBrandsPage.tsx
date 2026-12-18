import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import {
  ConfirmModal,
  EmptyState,
  ErrorState,
  Pagination,
  TableSkeleton,
} from '@/components/common';
import { useDebounce, useDocumentTitle } from '@/hooks';
import type { Brand, PaginationMeta } from '@/interfaces';
import { brandService } from '@/services';
import { extractApiErrorMessage } from '@/utils/error';
import { resolveMediaUrl, slugify } from '@/utils/formatters';

const brandSchema = z.object({
  name: z.string().trim().min(2, 'Brand name is required'),
  slug: z.string().trim().min(2, 'Slug is required'),
  description: z.string().optional(),
  isActive: z.boolean(),
});

type BrandFormValues = z.infer<typeof brandSchema>;

export function AdminBrandsPage() {
  useDocumentTitle('Brands Management');

  const [brands, setBrands] = useState<Brand[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 350);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Brand | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Brand | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<BrandFormValues>({
    resolver: zodResolver(brandSchema),
    defaultValues: { name: '', slug: '', description: '', isActive: true },
  });

  const watchedName = watch('name');

  const fetchBrands = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await brandService.getAdminBrands({
        page,
        limit: 12,
        search: debouncedSearch || undefined,
      });
      setBrands(res.items);
      setPagination(res.pagination);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load brands.'));
    } finally {
      setIsLoading(false);
    }
  }, [page, debouncedSearch]);

  useEffect(() => {
    void fetchBrands();
  }, [fetchBrands]);

  const openCreate = () => {
    setEditing(null);
    setLogoFile(null);
    setLogoPreview(null);
    reset({ name: '', slug: '', description: '', isActive: true });
    setModalOpen(true);
  };

  const openEdit = (brand: Brand) => {
    setEditing(brand);
    setLogoFile(null);
    setLogoPreview(null);
    reset({
      name: brand.name,
      slug: brand.slug,
      description: brand.description || '',
      isActive: brand.isActive,
    });
    setModalOpen(true);
  };

  const handleToggleStatus = async (brand: Brand) => {
    try {
      await brandService.toggleBrandStatus(brand.id, !brand.isActive);
      toast.success(`${brand.name} ${!brand.isActive ? 'enabled' : 'disabled'}`);
      void fetchBrands();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to update brand status.'));
    }
  };

  const onSubmit = async (values: BrandFormValues) => {
    const formData = new FormData();
    formData.append('name', values.name);
    formData.append('slug', values.slug);
    if (values.description) formData.append('description', values.description);
    formData.append('isActive', String(values.isActive));
    if (logoFile) formData.append('logo', logoFile);

    try {
      if (editing) {
        await brandService.updateBrand(editing.id, formData);
        toast.success('Brand updated');
      } else {
        await brandService.createBrand(formData);
        toast.success('Brand added');
      }
      setModalOpen(false);
      void fetchBrands();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to save brand.'));
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await brandService.deleteBrand(deleteTarget.id);
      toast.success('Brand deleted');
      setDeleteTarget(null);
      void fetchBrands();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to delete brand.'));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-[#073B28]">
            Brands Management
          </h2>
          <p className="text-sm text-[#05271D]/70">
            Manage equipment brands (Kisan Kraft, Husqvarna, NIKKO, STIHL, EMAS,
            G45) and upload official brand logos.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[#43B02A] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#168A3D]"
        >
          <Plus className="h-4 w-4" />
          Add Brand
        </button>
      </div>

      <div className="rounded-2xl border border-[#073B28]/10 bg-white p-4">
        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#05271D]/45" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search brands..."
            className="w-full rounded-xl border border-[#073B28]/15 bg-[#F5F8F4] py-2.5 pr-3 pl-9 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
          />
        </div>
      </div>

      {isLoading ? (
        <TableSkeleton rows={5} />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void fetchBrands()} />
      ) : brands.length === 0 ? (
        <EmptyState
          title="No brands added yet"
          description="Add authorized equipment brands and upload official logos when available."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#073B28]/10 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F5F8F4] text-xs uppercase tracking-wider text-[#05271D]/60">
                <tr>
                  <th className="px-4 py-3 font-semibold">Brand &amp; Logo</th>
                  <th className="px-4 py-3 font-semibold">Slug</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#073B28]/10">
                {brands.map((brand) => {
                  const logoSrc = resolveMediaUrl(brand.logoUrl);
                  return (
                    <tr key={brand.id} className="hover:bg-[#F5F8F4]/60">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-20 shrink-0 items-center justify-center rounded-xl border border-[#073B28]/10 bg-[#F5F8F4] px-2">
                            {logoSrc ? (
                              <img
                                src={logoSrc}
                                alt={brand.name}
                                className="max-h-8 w-auto object-contain"
                              />
                            ) : (
                              <span className="text-[11px] font-bold text-[#073B28]/60">
                                Text only
                              </span>
                            )}
                          </div>
                          <div>
                            <p className="font-bold text-[#073B28]">
                              {brand.name}
                            </p>
                            {brand.description && (
                              <p className="max-w-xs truncate text-xs text-[#05271D]/60">
                                {brand.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs font-mono text-[#05271D]/70">
                        {brand.slug}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => void handleToggleStatus(brand)}
                          className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                            brand.isActive
                              ? 'bg-[#43B02A]/15 text-[#168A3D] hover:bg-[#43B02A]/25'
                              : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                          }`}
                        >
                          {brand.isActive ? 'Enabled' : 'Disabled'}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(brand)}
                            className="rounded-lg border border-[#073B28]/15 p-2 text-[#073B28] hover:bg-[#073B28] hover:text-white"
                            aria-label={`Edit ${brand.name}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(brand)}
                            className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-600 hover:text-white"
                            aria-label={`Delete ${brand.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-4 pb-4">
            <Pagination pagination={pagination} onPageChange={setPage} />
          </div>
        </div>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#05271D]/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl border border-[#073B28]/15 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#073B28]/10 pb-4">
              <h3 className="font-display text-xl font-bold text-[#073B28]">
                {editing ? 'Edit Brand' : 'Add Brand'}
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
              <div>
                <label className="mb-1 block text-xs font-bold text-[#05271D]">
                  Brand Name *
                </label>
                <input
                  type="text"
                  {...register('name')}
                  onBlur={() => {
                    if (!editing && watchedName) {
                      setValue('slug', slugify(watchedName), {
                        shouldValidate: true,
                      });
                    }
                  }}
                  className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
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
                  <p className="mt-1 text-xs text-red-600">{errors.slug.message}</p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#05271D]">
                  Description
                </label>
                <textarea
                  rows={2}
                  {...register('description')}
                  className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#05271D]">
                  Official Brand Logo (Optional)
                </label>
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-[#073B28]/25 bg-[#F5F8F4] px-4 py-3 text-xs font-semibold text-[#073B28] hover:border-[#43B02A]">
                  <Upload className="h-4 w-4 text-[#168A3D]" />
                  <span>{logoFile ? logoFile.name : 'Upload official logo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      setLogoFile(file);
                      setLogoPreview(file ? URL.createObjectURL(file) : null);
                    }}
                    className="hidden"
                  />
                </label>
                {(logoPreview || editing?.logoUrl) && (
                  <div className="mt-2 inline-flex rounded-xl border border-[#073B28]/15 bg-[#F5F8F4] p-2">
                    <img
                      src={logoPreview || resolveMediaUrl(editing?.logoUrl) || ''}
                      alt="Brand logo preview"
                      className="h-12 w-auto object-contain"
                    />
                  </div>
                )}
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#073B28]">
                <input
                  type="checkbox"
                  {...register('isActive')}
                  className="h-4 w-4 accent-[#43B02A]"
                />
                <span>Enabled on Customer Website</span>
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
                  {isSubmitting ? 'Saving...' : 'Save Brand'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Brand"
        description={`Are you sure you want to delete "${deleteTarget?.name}"?`}
        isLoading={isDeleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
