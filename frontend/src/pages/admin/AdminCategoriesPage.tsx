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
  SafeImage,
  TableSkeleton,
} from '@/components/common';
import { useDebounce, useDocumentTitle } from '@/hooks';
import type { Category, PaginationMeta } from '@/interfaces';
import { categoryService } from '@/services';
import { extractApiErrorMessage } from '@/utils/error';
import { slugify } from '@/utils/formatters';

const categorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required'),
  slug: z.string().trim().min(2, 'Slug is required'),
  description: z.string().optional(),
  isActive: z.boolean(),
});

type CategoryFormValues = z.infer<typeof categorySchema>;

export function AdminCategoriesPage() {
  useDocumentTitle('Categories Management');

  const [categories, setCategories] = useState<Category[]>([]);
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
  const [editing, setEditing] = useState<Category | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: '', slug: '', description: '', isActive: true },
  });

  const watchedName = watch('name');

  const fetchCategories = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await categoryService.getAdminCategories({
        page,
        limit: 12,
        search: debouncedSearch || undefined,
      });
      setCategories(res.items);
      setPagination(res.pagination);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load categories.'));
    } finally {
      setIsLoading(false);
    }
  }, [page, debouncedSearch]);

  useEffect(() => {
    void fetchCategories();
  }, [fetchCategories]);

  const openCreate = () => {
    setEditing(null);
    setImageFile(null);
    setImagePreview(null);
    reset({ name: '', slug: '', description: '', isActive: true });
    setModalOpen(true);
  };

  const openEdit = (category: Category) => {
    setEditing(category);
    setImageFile(null);
    setImagePreview(null);
    reset({
      name: category.name,
      slug: category.slug,
      description: category.description || '',
      isActive: category.isActive,
    });
    setModalOpen(true);
  };

  const handleToggleStatus = async (category: Category) => {
    try {
      await categoryService.toggleCategoryStatus(category.id, !category.isActive);
      toast.success(
        `${category.name} ${!category.isActive ? 'enabled' : 'disabled'}`
      );
      void fetchCategories();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to update status.'));
    }
  };

  const onSubmit = async (values: CategoryFormValues) => {
    const formData = new FormData();
    formData.append('name', values.name);
    formData.append('slug', values.slug);
    if (values.description) formData.append('description', values.description);
    formData.append('isActive', String(values.isActive));
    if (imageFile) formData.append('image', imageFile);

    try {
      if (editing) {
        await categoryService.updateCategory(editing.id, formData);
        toast.success('Category updated');
      } else {
        await categoryService.createCategory(formData);
        toast.success('Category created');
      }
      setModalOpen(false);
      void fetchCategories();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to save category.'));
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await categoryService.deleteCategory(deleteTarget.id);
      toast.success('Category deleted');
      setDeleteTarget(null);
      void fetchCategories();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to delete category.'));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-[#073B28]">
            Categories Management
          </h2>
          <p className="text-sm text-[#05271D]/70">
            Create, edit, upload category images, and enable/disable visibility.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[#43B02A] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#168A3D]"
        >
          <Plus className="h-4 w-4" />
          Add Category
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
            placeholder="Search categories..."
            className="w-full rounded-xl border border-[#073B28]/15 bg-[#F5F8F4] py-2.5 pr-3 pl-9 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
          />
        </div>
      </div>

      {isLoading ? (
        <TableSkeleton rows={5} />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void fetchCategories()} />
      ) : categories.length === 0 ? (
        <EmptyState
          title="No categories found"
          description="Create equipment categories such as Chain Saw, Brush Cutter, and Mini Tiller."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#073B28]/10 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F5F8F4] text-xs uppercase tracking-wider text-[#05271D]/60">
                <tr>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Slug</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#073B28]/10">
                {categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-[#F5F8F4]/60">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-[#F5F8F4]">
                          <SafeImage
                            src={cat.imageUrl}
                            alt={cat.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div>
                          <p className="font-bold text-[#073B28]">{cat.name}</p>
                          {cat.description && (
                            <p className="max-w-xs truncate text-xs text-[#05271D]/60">
                              {cat.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs font-mono text-[#05271D]/70">
                      {cat.slug}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => void handleToggleStatus(cat)}
                        className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                          cat.isActive
                            ? 'bg-[#43B02A]/15 text-[#168A3D] hover:bg-[#43B02A]/25'
                            : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                        }`}
                      >
                        {cat.isActive ? 'Enabled' : 'Disabled'}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(cat)}
                          className="rounded-lg border border-[#073B28]/15 p-2 text-[#073B28] hover:bg-[#073B28] hover:text-white"
                          aria-label={`Edit ${cat.name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(cat)}
                          className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-600 hover:text-white"
                          aria-label={`Delete ${cat.name}`}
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

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#05271D]/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl border border-[#073B28]/15 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#073B28]/10 pb-4">
              <h3 className="font-display text-xl font-bold text-[#073B28]">
                {editing ? 'Edit Category' : 'Create Category'}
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
                  Category Name *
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
                  Category Image
                </label>
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-[#073B28]/25 bg-[#F5F8F4] px-4 py-3 text-xs font-semibold text-[#073B28] hover:border-[#43B02A]">
                  <Upload className="h-4 w-4 text-[#168A3D]" />
                  <span>
                    {imageFile
                      ? imageFile.name
                      : 'Upload category image (JPG, PNG, WEBP, or GIF)'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      setImageFile(file);
                      setImagePreview(file ? URL.createObjectURL(file) : null);
                    }}
                    className="hidden"
                  />
                </label>
                {(imagePreview || editing?.imageUrl) && (
                  <div className="mt-2 h-20 w-24 overflow-hidden rounded-xl border border-[#073B28]/15">
                    {imagePreview ? (
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <SafeImage
                        src={editing?.imageUrl}
                        alt={editing?.name || 'Category'}
                        className="h-full w-full object-cover"
                      />
                    )}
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
                  {isSubmitting ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Category"
        description={`Delete "${deleteTarget?.name}"? Products linked to this category may need reassignment.`}
        isLoading={isDeleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
