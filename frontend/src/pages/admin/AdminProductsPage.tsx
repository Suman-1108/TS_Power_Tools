import { zodResolver } from '@hookform/resolvers/zod';
import {
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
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
import {
  AvailabilityBadge,
  getProductPrimaryImage,
} from '@/components/products/ProductCard';
import { AVAILABILITY_STATUSES } from '@/config/constants';
import { useDebounce, useDocumentTitle } from '@/hooks';
import type {
  Brand,
  Category,
  PaginationMeta,
  Product,
  ProductAvailabilityStatus,
} from '@/interfaces';
import { brandService, categoryService, productService } from '@/services';
import { extractApiErrorMessage } from '@/utils/error';
import {
  normalizeSpecifications,
  resolveMediaUrl,
  slugify,
} from '@/utils/formatters';

const productFormSchema = z.object({
  name: z.string().trim().min(2, 'Product name is required'),
  slug: z.string().trim().min(2, 'Product slug is required'),
  description: z.string().trim().min(10, 'Product description is required'),
  categoryId: z.string().min(1, 'Please select a category'),
  brandId: z.string().min(1, 'Please select a brand'),
  model: z.string().trim().min(1, 'Product model is required'),
  availabilityStatus: z.enum([
    'In Stock',
    'Limited Stock',
    'On Order',
    'Out of Stock',
  ]),
  featured: z.boolean(),
  isActive: z.boolean(),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  specifications: z.array(
    z.object({
      key: z.string(),
      value: z.string(),
    })
  ),
});

type ProductFormValues = z.infer<typeof productFormSchema>;

export function AdminProductsPage() {
  useDocumentTitle('Products Management');

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterBrand, setFilterBrand] = useState('');
  const debouncedSearch = useDebounce(search, 350);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);

  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: '',
      slug: '',
      description: '',
      categoryId: '',
      brandId: '',
      model: '',
      availabilityStatus: 'In Stock',
      featured: false,
      isActive: true,
      seoTitle: '',
      seoDescription: '',
      specifications: [{ key: '', value: '' }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'specifications',
  });

  const watchedName = watch('name');

  useEffect(() => {
    const loadDropdowns = async () => {
      const [catRes, brandRes] = await Promise.allSettled([
        categoryService.getAdminCategories({ limit: 100 }),
        brandService.getAdminBrands({ limit: 100 }),
      ]);
      if (catRes.status === 'fulfilled') setCategories(catRes.value.items);
      if (brandRes.status === 'fulfilled') setBrands(brandRes.value.items);
    };
    void loadDropdowns();
  }, []);

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await productService.getProducts({
        page,
        limit: 10,
        search: debouncedSearch || undefined,
        category: filterCategory || undefined,
        brand: filterBrand || undefined,
      });
      setProducts(res.items);
      setPagination(res.pagination);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load products.'));
    } finally {
      setIsLoading(false);
    }
  }, [page, debouncedSearch, filterCategory, filterBrand]);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    return () => {
      previewUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previewUrls]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setSelectedFiles([]);
    setPreviewUrls([]);
    reset({
      name: '',
      slug: '',
      description: '',
      categoryId: '',
      brandId: '',
      model: '',
      availabilityStatus: 'In Stock',
      featured: false,
      isActive: true,
      seoTitle: '',
      seoDescription: '',
      specifications: [{ key: 'Engine / Power', value: '' }],
    });
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setSelectedFiles([]);
    setPreviewUrls([]);
    const normalizedSpecs = normalizeSpecifications(product.specifications);
    reset({
      name: product.name,
      slug: product.slug,
      description: product.description,
      categoryId: String(product.categoryId),
      brandId: String(product.brandId),
      model: product.model || '',
      availabilityStatus: product.availabilityStatus as ProductAvailabilityStatus,
      featured: Boolean(product.featured),
      isActive: product.isActive ?? true,
      seoTitle: product.seoTitle || '',
      seoDescription: product.seoDescription || '',
      specifications:
        normalizedSpecs.length > 0 ? normalizedSpecs : [{ key: '', value: '' }],
    });
    setModalOpen(true);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    previewUrls.forEach((url) => URL.revokeObjectURL(url));
    setSelectedFiles(files);
    setPreviewUrls(files.map((file) => URL.createObjectURL(file)));
  };

  const handleRemoveExistingImage = async (
    productId: number | string,
    imageId?: number | string
  ) => {
    if (!imageId) return;
    try {
      await productService.deleteProductImage(productId, imageId);
      toast.success('Image removed');
      setEditingProduct((prev) => {
        if (!prev) return prev;
        const filtered = (prev.images || []).filter((img) =>
          typeof img === 'string' ? true : img.id !== imageId
        );
        return { ...prev, images: filtered as Product['images'] };
      });
      void fetchProducts();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to delete image.'));
    }
  };

  const onSubmit = async (values: ProductFormValues) => {
    const formData = new FormData();
    formData.append('name', values.name);
    formData.append('slug', values.slug);
    formData.append('description', values.description);
    formData.append('categoryId', values.categoryId);
    formData.append('brandId', values.brandId);
    formData.append('model', values.model);
    formData.append('availabilityStatus', values.availabilityStatus);
    formData.append('featured', String(values.featured));
    formData.append('isActive', String(values.isActive));
    if (values.seoTitle) formData.append('seoTitle', values.seoTitle);
    if (values.seoDescription)
      formData.append('seoDescription', values.seoDescription);

    const cleanedSpecs = values.specifications.filter(
      (s) => s.key.trim() && s.value.trim()
    );
    formData.append('specifications', JSON.stringify(cleanedSpecs));

    selectedFiles.forEach((file) => {
      formData.append('images', file);
    });

    try {
      if (editingProduct) {
        await productService.updateProduct(editingProduct.id, formData);
        toast.success('Product updated successfully');
      } else {
        await productService.createProduct(formData);
        toast.success('Product created successfully');
      }
      setModalOpen(false);
      void fetchProducts();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to save product.'));
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await productService.deleteProduct(deleteTarget.id);
      toast.success('Product deleted');
      setDeleteTarget(null);
      void fetchProducts();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to delete product.'));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-[#073B28]">
            Products Management
          </h2>
          <p className="text-sm text-[#05271D]/70">
            Add, edit, upload equipment images, manage specs and SEO metadata.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-[#43B02A] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#168A3D]"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-[#073B28]/10 bg-white p-4 sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#05271D]/45" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search products or models..."
            className="w-full rounded-xl border border-[#073B28]/15 bg-[#F5F8F4] py-2.5 pr-3 pl-9 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
          />
        </div>

        <select
          value={filterCategory}
          onChange={(e) => {
            setFilterCategory(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-[#073B28]/15 bg-[#F5F8F4] px-3 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.slug || cat.name}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          value={filterBrand}
          onChange={(e) => {
            setFilterBrand(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-[#073B28]/15 bg-[#F5F8F4] px-3 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
        >
          <option value="">All Brands</option>
          {brands.map((brand) => (
            <option key={brand.id} value={brand.slug || brand.name}>
              {brand.name}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      {isLoading ? (
        <TableSkeleton rows={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void fetchProducts()} />
      ) : products.length === 0 ? (
        <EmptyState
          title="No products found"
          description="Create your first product to display it on the customer website."
          action={
            <button
              type="button"
              onClick={openCreateModal}
              className="rounded-xl bg-[#073B28] px-4 py-2 text-sm font-semibold text-white"
            >
              Add Product
            </button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#073B28]/10 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F5F8F4] text-xs uppercase tracking-wider text-[#05271D]/60">
                <tr>
                  <th className="px-4 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Brand</th>
                  <th className="px-4 py-3 font-semibold">Availability</th>
                  <th className="px-4 py-3 font-semibold">Featured</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#073B28]/10">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-[#F5F8F4]/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#F5F8F4]">
                          <SafeImage
                            src={getProductPrimaryImage(product)}
                            alt={product.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div>
                          <p className="font-bold text-[#073B28]">
                            {product.name}
                          </p>
                          <p className="text-xs text-[#05271D]/60">
                            Model: {product.model || '—'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium">
                      {product.categoryName || '—'}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium">
                      {product.brandName || '—'}
                    </td>
                    <td className="px-4 py-3">
                      <AvailabilityBadge status={product.availabilityStatus} />
                    </td>
                    <td className="px-4 py-3">
                      {product.featured ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#C69A48]/20 px-2.5 py-0.5 text-xs font-bold text-[#8A641E]">
                          <Sparkles className="h-3 w-3" />
                          Featured
                        </span>
                      ) : (
                        <span className="text-xs text-[#05271D]/45">Standard</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          className="rounded-lg border border-[#073B28]/15 p-2 text-[#073B28] transition hover:bg-[#073B28] hover:text-white"
                          aria-label={`Edit ${product.name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(product)}
                          className="rounded-lg border border-red-200 p-2 text-red-600 transition hover:bg-red-600 hover:text-white"
                          aria-label={`Delete ${product.name}`}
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

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#05271D]/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#073B28]/15 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#073B28]/10 pb-4">
              <h3 className="font-display text-xl font-bold text-[#073B28]">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-[#05271D]/60 hover:bg-[#073B28]/5"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#05271D]">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    {...register('name')}
                    onBlur={() => {
                      if (!editingProduct && watchedName) {
                        setValue('slug', slugify(watchedName), {
                          shouldValidate: true,
                        });
                      }
                    }}
                    className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-xs font-bold text-[#05271D]">
                      Product Slug *
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setValue('slug', slugify(watchedName || ''), {
                          shouldValidate: true,
                        })
                      }
                      className="text-[11px] font-semibold text-[#168A3D] hover:underline"
                    >
                      Generate from name
                    </button>
                  </div>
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

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#05271D]">
                    Category *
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
                    Brand *
                  </label>
                  <select
                    {...register('brandId')}
                    className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
                  >
                    <option value="">Select Brand</option>
                    {brands.map((brand) => (
                      <option key={brand.id} value={String(brand.id)}>
                        {brand.name}
                      </option>
                    ))}
                  </select>
                  {errors.brandId && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.brandId.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#05271D]">
                    Product Model *
                  </label>
                  <input
                    type="text"
                    {...register('model')}
                    placeholder="e.g. MS 250 / BC-520"
                    className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
                  />
                  {errors.model && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.model.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#05271D]">
                  Product Description *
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

              {/* Specifications Builder */}
              <div className="rounded-2xl border border-[#073B28]/10 bg-[#F5F8F4] p-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#073B28]">
                    Specifications
                  </label>
                  <button
                    type="button"
                    onClick={() => append({ key: '', value: '' })}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#168A3D] hover:underline"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Row
                  </button>
                </div>
                <div className="mt-3 space-y-2">
                  {fields.map((field, index) => (
                    <div key={field.id} className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Spec Name (e.g. Displacement)"
                        {...register(`specifications.${index}.key`)}
                        className="w-1/2 rounded-lg border border-[#073B28]/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#43B02A]"
                      />
                      <input
                        type="text"
                        placeholder="Value (e.g. 52 cc)"
                        {...register(`specifications.${index}.value`)}
                        className="w-1/2 rounded-lg border border-[#073B28]/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#43B02A]"
                      />
                      <button
                        type="button"
                        onClick={() => remove(index)}
                        className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                        aria-label="Remove specification"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Availability & Toggles */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#05271D]">
                    Availability Status
                  </label>
                  <select
                    {...register('availabilityStatus')}
                    className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
                  >
                    {AVAILABILITY_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#073B28]/15 bg-[#F5F8F4] px-4 py-2.5 text-sm font-semibold text-[#073B28]">
                  <input
                    type="checkbox"
                    {...register('featured')}
                    className="h-4 w-4 accent-[#43B02A]"
                  />
                  <span>Featured Product</span>
                </label>

                <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#073B28]/15 bg-[#F5F8F4] px-4 py-2.5 text-sm font-semibold text-[#073B28]">
                  <input
                    type="checkbox"
                    {...register('isActive')}
                    className="h-4 w-4 accent-[#43B02A]"
                  />
                  <span>Active on Website</span>
                </label>
              </div>

              {/* Image Upload */}
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#05271D]">
                  Upload Product Images
                </label>
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#073B28]/20 bg-[#F5F8F4] px-4 py-5 text-center transition hover:border-[#43B02A]">
                  <Upload className="h-6 w-6 text-[#168A3D]" />
                  <span className="mt-1.5 text-xs font-semibold text-[#073B28]">
                    Click to select product images (JPG, PNG, WEBP, or GIF)
                  </span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                {/* New file previews */}
                {previewUrls.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {previewUrls.map((url, idx) => (
                      <img
                        key={idx}
                        src={url}
                        alt="New upload preview"
                        className="h-16 w-16 rounded-xl border border-[#43B02A] object-cover"
                      />
                    ))}
                  </div>
                )}

                {/* Existing uploaded images */}
                {editingProduct &&
                  editingProduct.images &&
                  editingProduct.images.length > 0 && (
                    <div className="mt-3">
                      <p className="mb-1.5 text-xs font-semibold text-[#05271D]/65">
                        Existing Images:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {editingProduct.images.map((img, idx) => {
                          const url = typeof img === 'string' ? img : img.url;
                          const imageId = typeof img === 'string' ? undefined : img.id;
                          return (
                            <div key={`${url}-${idx}`} className="relative">
                              <img
                                src={resolveMediaUrl(url) || ''}
                                alt="Existing product"
                                className="h-16 w-16 rounded-xl border border-[#073B28]/15 object-cover"
                              />
                              {imageId && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleRemoveExistingImage(
                                      editingProduct.id,
                                      imageId
                                    )
                                  }
                                  className="absolute -right-1.5 -top-1.5 rounded-full bg-red-600 p-0.5 text-white shadow-xs"
                                  aria-label="Remove image"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
              </div>

              {/* SEO Metadata */}
              <div className="grid gap-4 border-t border-[#073B28]/10 pt-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#05271D]">
                    SEO Title
                  </label>
                  <input
                    type="text"
                    {...register('seoTitle')}
                    placeholder="Custom search engine title"
                    className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#05271D]">
                    SEO Description
                  </label>
                  <input
                    type="text"
                    {...register('seoDescription')}
                    placeholder="Short meta description for search results"
                    className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-[#073B28]/10 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[#073B28]/20 px-5 py-2.5 text-sm font-semibold text-[#05271D]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-xl bg-[#073B28] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#05271D] disabled:opacity-60"
                >
                  {isSubmitting
                    ? 'Saving...'
                    : editingProduct
                    ? 'Save Changes'
                    : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Product"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        isLoading={isDeleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
