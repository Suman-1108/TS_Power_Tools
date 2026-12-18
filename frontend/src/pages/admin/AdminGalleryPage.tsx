import { zodResolver } from '@hookform/resolvers/zod';
import { FolderPlus, Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import {
  CardGridSkeleton,
  ConfirmModal,
  EmptyState,
  ErrorState,
  Pagination,
  SafeImage,
} from '@/components/common';
import { useDocumentTitle } from '@/hooks';
import type {
  GalleryCategory,
  GalleryItem,
  PaginationMeta,
} from '@/interfaces';
import { galleryService } from '@/services';
import { extractApiErrorMessage } from '@/utils/error';
import { slugify } from '@/utils/formatters';

const galleryItemSchema = z.object({
  title: z.string().trim().min(2, 'Image title is required'),
  categoryId: z.string().min(1, 'Please select a gallery category'),
  caption: z.string().optional(),
  featured: z.boolean(),
});

type GalleryItemFormValues = z.infer<typeof galleryItemSchema>;

export function AdminGalleryPage() {
  useDocumentTitle('Gallery Management');

  const [items, setItems] = useState<GalleryItem[]>([]);
  const [categories, setCategories] = useState<GalleryCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<GalleryItem | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [newCategoryName, setNewCategoryName] = useState('');
  const [isAddingCategory, setIsAddingCategory] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<GalleryItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<GalleryItemFormValues>({
    resolver: zodResolver(galleryItemSchema),
    defaultValues: { title: '', categoryId: '', caption: '', featured: false },
  });

  const [catReloadCount, setCatReloadCount] = useState(0);
  const [galleryReloadCount, setGalleryReloadCount] = useState(0);

  const loadCategories = useCallback(() => {
    setCatReloadCount((c) => c + 1);
  }, []);

  const fetchGallery = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setGalleryReloadCount((c) => c + 1);
  }, []);

  useEffect(() => {
    let active = true;
    galleryService
      .getGalleryCategories()
      .then((data) => {
        if (active) setCategories(data);
      })
      .catch(() => {
        // handled cleanly
      });
    return () => {
      active = false;
    };
  }, [catReloadCount]);

  useEffect(() => {
    let active = true;
    galleryService
      .getGalleryItems({
        page,
        limit: 12,
        category: selectedCategory || undefined,
      })
      .then((res) => {
        if (!active) return;
        setItems(res.items);
        setPagination(res.pagination);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(extractApiErrorMessage(err, 'Unable to load gallery items.'));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, selectedCategory, galleryReloadCount]);

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    setIsAddingCategory(true);
    try {
      await galleryService.createGalleryCategory({
        name: newCategoryName.trim(),
        slug: slugify(newCategoryName),
      });
      setNewCategoryName('');
      toast.success('Gallery category added');
      void loadCategories();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to add category.'));
    } finally {
      setIsAddingCategory(false);
    }
  };

  const handleDeleteCategory = async (id: number | string) => {
    try {
      await galleryService.deleteGalleryCategory(id);
      toast.success('Gallery category removed');
      void loadCategories();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Cannot remove category.'));
    }
  };

  const openUploadModal = () => {
    setEditing(null);
    setImageFile(null);
    setImagePreview(null);
    reset({
      title: '',
      categoryId: categories[0] ? String(categories[0].id) : '',
      caption: '',
      featured: false,
    });
    setModalOpen(true);
  };

  const openEditModal = (item: GalleryItem) => {
    setEditing(item);
    setImageFile(null);
    setImagePreview(null);
    reset({
      title: item.title,
      categoryId: String(item.categoryId),
      caption: item.caption || '',
      featured: Boolean(item.featured),
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: GalleryItemFormValues) => {
    if (!editing && !imageFile) {
      toast.error('Please choose an image file to upload');
      return;
    }

    const formData = new FormData();
    formData.append('title', values.title);
    formData.append('categoryId', values.categoryId);
    if (values.caption) formData.append('caption', values.caption);
    formData.append('featured', String(values.featured));
    if (imageFile) formData.append('image', imageFile);

    try {
      if (editing) {
        await galleryService.updateGalleryItem(editing.id, formData);
        toast.success('Gallery photo updated');
      } else {
        await galleryService.createGalleryItem(formData);
        toast.success('Photo uploaded to gallery');
      }
      setModalOpen(false);
      void fetchGallery();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to save gallery photo.'));
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await galleryService.deleteGalleryItem(deleteTarget.id);
      toast.success('Photo deleted');
      setDeleteTarget(null);
      void fetchGallery();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to delete photo.'));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-[#073B28]">
            Gallery Management
          </h2>
          <p className="text-sm text-[#05271D]/70">
            Upload product, equipment, and business photographs and manage
            gallery categories.
          </p>
        </div>

        <button
          type="button"
          onClick={openUploadModal}
          className="inline-flex items-center gap-2 rounded-xl bg-[#43B02A] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#168A3D]"
        >
          <Plus className="h-4 w-4" />
          Upload Photo
        </button>
      </div>

      {/* Gallery Category Manager */}
      <div className="rounded-2xl border border-[#073B28]/10 bg-white p-5">
        <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#073B28]">
          Gallery Categories
        </h3>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('');
              setPage(1);
            }}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold ${
              selectedCategory === ''
                ? 'bg-[#073B28] text-white'
                : 'bg-[#F5F8F4] text-[#073B28]'
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="inline-flex items-center rounded-xl border border-[#073B28]/15 bg-[#F5F8F4] pr-1"
            >
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.slug || String(cat.id));
                  setPage(1);
                }}
                className={`rounded-l-xl px-3 py-1.5 text-xs font-bold ${
                  selectedCategory === (cat.slug || String(cat.id))
                    ? 'bg-[#073B28] text-white'
                    : 'text-[#073B28]'
                }`}
              >
                {cat.name}
              </button>
              <button
                type="button"
                onClick={() => void handleDeleteCategory(cat.id)}
                className="p-1 text-red-500 hover:text-red-700"
                title={`Delete ${cat.name}`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => void handleCreateCategory(e)}
          className="mt-4 flex max-w-md gap-2"
        >
          <input
            type="text"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            placeholder="New gallery category (e.g. Product Photographs)"
            className="flex-1 rounded-xl border border-[#073B28]/15 bg-[#F5F8F4] px-3.5 py-2 text-xs outline-none focus:border-[#43B02A] focus:bg-white"
          />
          <button
            type="submit"
            disabled={isAddingCategory}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#073B28] px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
          >
            <FolderPlus className="h-3.5 w-3.5" />
            Add
          </button>
        </form>
      </div>

      {/* Gallery Grid */}
      {isLoading ? (
        <CardGridSkeleton count={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void fetchGallery()} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No gallery photographs found"
          description="Upload photographs to showcase your machinery and workshop."
        />
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl border border-[#073B28]/10 bg-white shadow-xs"
              >
                <div className="aspect-[4/3] bg-[#F5F8F4]">
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-4">
                  {item.categoryName && (
                    <span className="inline-block rounded-full bg-[#43B02A]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#168A3D]">
                      {item.categoryName}
                    </span>
                  )}
                  <h3 className="mt-1.5 font-display text-sm font-bold text-[#073B28] truncate">
                    {item.title}
                  </h3>
                  {item.caption && (
                    <p className="mt-1 text-xs text-[#05271D]/65 line-clamp-2">
                      {item.caption}
                    </p>
                  )}

                  <div className="mt-3 flex justify-end gap-1.5 border-t border-[#073B28]/10 pt-3">
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className="rounded-lg border border-[#073B28]/15 p-1.5 text-[#073B28] hover:bg-[#073B28] hover:text-white"
                      aria-label={`Edit ${item.title}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-600 hover:text-white"
                      aria-label={`Delete ${item.title}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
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
                {editing ? 'Edit Photo Details' : 'Upload Gallery Photo'}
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
                  Photo Title *
                </label>
                <input
                  type="text"
                  {...register('title')}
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
                  Gallery Category *
                </label>
                <select
                  {...register('categoryId')}
                  className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
                >
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={String(cat.id)}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                {errors.categoryId && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.categoryId.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#05271D]">
                  Caption (Optional)
                </label>
                <textarea
                  rows={2}
                  {...register('caption')}
                  className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#05271D]">
                  Photograph {editing ? '(Optional to replace)' : '*'}
                </label>
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-[#073B28]/25 bg-[#F5F8F4] px-4 py-3 text-xs font-semibold text-[#073B28]">
                  <Upload className="h-4 w-4 text-[#168A3D]" />
                  <span>{imageFile ? imageFile.name : 'Select image file'}</span>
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
                  <div className="mt-2 h-24 w-32 overflow-hidden rounded-xl border border-[#073B28]/15">
                    {imagePreview ? (
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <SafeImage
                        src={editing?.imageUrl}
                        alt={editing?.title || 'Gallery'}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                )}
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#073B28]">
                <input
                  type="checkbox"
                  {...register('featured')}
                  className="h-4 w-4 accent-[#43B02A]"
                />
                <span>Feature in Company Highlights</span>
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
                  {isSubmitting ? 'Saving...' : 'Save Photo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Photo"
        description={`Remove "${deleteTarget?.title}" from the gallery?`}
        isLoading={isDeleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
