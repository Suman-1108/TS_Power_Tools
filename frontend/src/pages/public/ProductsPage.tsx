import { useCallback, useEffect, useState } from 'react';
import { Filter, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import {
  CardGridSkeleton,
  EmptyState,
  ErrorState,
  Pagination,
} from '@/components/common';
import { ProductCard } from '@/components/products/ProductCard';
import { AVAILABILITY_STATUSES } from '@/config/constants';
import { useDebounce, useDocumentTitle } from '@/hooks';
import type { Brand, Category, PaginationMeta, Product } from '@/interfaces';
import { brandService, categoryService, productService } from '@/services';
import { extractApiErrorMessage } from '@/utils/error';

export function ProductsPage() {
  useDocumentTitle(
    'Products Catalogue',
    'Browse Chain Saws, Brush Cutters, Earth Augers, Mini Tillers, Hedge Trimmers, Blowers, Sprayers, and genuine spare parts.'
  );

  const [searchParams, setSearchParams] = useSearchParams();
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const selectedCategory = searchParams.get('category') || '';
  const selectedBrand = searchParams.get('brand') || '';
  const selectedAvailability = searchParams.get('availability') || '';
  const page = Number(searchParams.get('page')) || 1;
  const [sortBy, setSortBy] = useState<'newest' | 'name_asc' | 'name_desc'>(
    'newest'
  );
  const [reloadCount, setReloadCount] = useState(0);

  const debouncedSearch = useDebounce(searchInput, 350);

  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load filter dropdown options
  useEffect(() => {
    let active = true;
    Promise.allSettled([
      categoryService.getCategories({ isActive: true, limit: 50 }),
      brandService.getBrands({ isActive: true, limit: 50 }),
    ]).then(([catRes, brandRes]) => {
      if (!active) return;
      if (catRes.status === 'fulfilled') setCategories(catRes.value.items);
      if (brandRes.status === 'fulfilled') setBrands(brandRes.value.items);
    });
    return () => {
      active = false;
    };
  }, []);

  const fetchProducts = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadCount((c) => c + 1);
  }, []);

  useEffect(() => {
    let active = true;
    productService
      .getProducts({
        page,
        limit: 12,
        search: debouncedSearch || undefined,
        category: selectedCategory || undefined,
        brand: selectedBrand || undefined,
        availabilityStatus: selectedAvailability || undefined,
        sort: sortBy,
        isActive: true,
      })
      .then((res) => {
        if (!active) return;
        setProducts(res.items);
        setPagination(res.pagination);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          extractApiErrorMessage(err, 'Unable to load products from the server.')
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [
    page,
    debouncedSearch,
    selectedCategory,
    selectedBrand,
    selectedAvailability,
    sortBy,
    reloadCount,
  ]);

  const updateUrlParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    next.delete('page');
    setSearchParams(next, { replace: true });
  };

  const handlePageChange = (nextPage: number) => {
    const next = new URLSearchParams(searchParams);
    if (nextPage > 1) {
      next.set('page', String(nextPage));
    } else {
      next.delete('page');
    }
    setSearchParams(next, { replace: true });
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setSortBy('newest');
    setSearchParams({}, { replace: true });
  };

  return (
    <div>
      {/* Page Banner */}
      <section className="bg-[#05271D] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-wider text-[#C69A48]">
            Industrial &amp; Agricultural Machinery
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
            Product Catalogue
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-white/75 sm:text-base">
            Filter by equipment category, brand, or availability status, and send
            an instant WhatsApp enquiry for pricing or stock confirmation.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Search & Filter Toolbar */}
        <div className="rounded-2xl border border-[#073B28]/10 bg-white p-4 shadow-xs sm:p-5">
          <div className="grid gap-3 md:grid-cols-12">
            {/* Search */}
            <div className="relative md:col-span-4">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#05271D]/45" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  handlePageChange(1);
                }}
                placeholder="Search tool name, model..."
                className="w-full rounded-xl border border-[#073B28]/15 bg-[#F5F8F4] py-2.5 pr-3.5 pl-10 text-sm outline-none transition focus:border-[#43B02A] focus:bg-white"
              />
            </div>

            {/* Category */}
            <div className="md:col-span-3">
              <div className="relative">
                <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#05271D]/45" />
                <select
                  value={selectedCategory}
                  onChange={(e) => updateUrlParam('category', e.target.value)}
                  aria-label="Filter by category"
                  className="w-full rounded-xl border border-[#073B28]/15 bg-[#F5F8F4] py-2.5 pr-3 pl-9 text-sm outline-none transition focus:border-[#43B02A] focus:bg-white"
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.slug || cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Brand */}
            <div className="md:col-span-2">
              <select
                value={selectedBrand}
                onChange={(e) => updateUrlParam('brand', e.target.value)}
                aria-label="Filter by brand"
                className="w-full rounded-xl border border-[#073B28]/15 bg-[#F5F8F4] px-3 py-2.5 text-sm outline-none transition focus:border-[#43B02A] focus:bg-white"
              >
                <option value="">All Brands</option>
                {brands.map((brand) => (
                  <option key={brand.id} value={brand.slug || brand.name}>
                    {brand.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Availability */}
            <div className="md:col-span-2">
              <select
                value={selectedAvailability}
                onChange={(e) => updateUrlParam('availability', e.target.value)}
                aria-label="Filter by availability"
                className="w-full rounded-xl border border-[#073B28]/15 bg-[#F5F8F4] px-3 py-2.5 text-sm outline-none transition focus:border-[#43B02A] focus:bg-white"
              >
                <option value="">Any Availability</option>
                {AVAILABILITY_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            {/* Reset */}
            <div className="md:col-span-1">
              <button
                type="button"
                onClick={handleResetFilters}
                title="Reset filters"
                className="inline-flex h-full w-full items-center justify-center gap-1.5 rounded-xl border border-[#073B28]/15 px-3 py-2.5 text-xs font-semibold text-[#073B28] transition hover:bg-[#073B28]/5"
              >
                <RotateCcw className="h-4 w-4" />
                <span className="md:hidden">Reset</span>
              </button>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#073B28]/10 pt-3 text-xs text-[#05271D]/70">
            <span>
              Showing <strong className="text-[#073B28]">{products.length}</strong> of{' '}
              <strong className="text-[#073B28]">{pagination.total}</strong> products
            </span>
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#168A3D]" />
              <label htmlFor="sort-products" className="font-medium">
                Sort:
              </label>
              <select
                id="sort-products"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as 'newest' | 'name_asc' | 'name_desc')
                }
                className="rounded-lg border border-[#073B28]/15 bg-[#F5F8F4] px-2.5 py-1 text-xs font-semibold text-[#073B28] outline-none"
              >
                <option value="newest">Newest First</option>
                <option value="name_asc">Name (A–Z)</option>
                <option value="name_desc">Name (Z–A)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Catalogue Grid */}
        <div className="mt-8">
          {isLoading ? (
            <CardGridSkeleton count={6} />
          ) : error ? (
            <ErrorState message={error} onRetry={() => void fetchProducts()} />
          ) : products.length === 0 ? (
            <EmptyState
              title="No matching products found"
              description="Try clearing your search or selecting a different category or brand filter."
              action={
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="rounded-xl bg-[#073B28] px-4 py-2 text-sm font-semibold text-white"
                >
                  Clear Filters
                </button>
              }
            />
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <Pagination
                pagination={pagination}
                onPageChange={(nextPage) => {
                  handlePageChange(nextPage);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
