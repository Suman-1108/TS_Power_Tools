import { useCallback, useEffect, useState } from 'react';
import { Expand } from 'lucide-react';
import {
  CardGridSkeleton,
  EmptyState,
  ErrorState,
  Pagination,
  SafeImage,
} from '@/components/common';
import { LightboxModal } from '@/components/gallery/LightboxModal';
import { useDocumentTitle } from '@/hooks';
import type {
  GalleryCategory,
  GalleryItem,
  PaginationMeta,
} from '@/interfaces';
import { galleryService } from '@/services';
import { extractApiErrorMessage } from '@/utils/error';

export function GalleryPage() {
  useDocumentTitle(
    'Gallery',
    'Browse product photographs, agricultural equipment in action, and T.S Power Tools showroom images.'
  );

  const [categories, setCategories] = useState<GalleryCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let active = true;
    galleryService
      .getGalleryCategories()
      .then((data) => {
        if (active) setCategories(data);
      })
      .catch(() => {
        // Categories fallback to empty filter tabs
      });
    return () => {
      active = false;
    };
  }, []);

  const fetchGallery = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadCount((c) => c + 1);
  }, []);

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
        setError(extractApiErrorMessage(err, 'Unable to load gallery images.'));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, selectedCategory, reloadCount]);

  return (
    <div>
      <section className="bg-[#05271D] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-wider text-[#C69A48]">
            Showroom &amp; Field Showcase
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
            Photo Gallery
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-white/75 sm:text-base">
            Explore product photographs, equipment demonstrations, and our
            Kanyakumari business showroom. Click any photograph to open the
            lightbox viewer.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Category Tabs */}
        <div className="flex flex-wrap items-center gap-2 pb-6">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('');
              setPage(1);
            }}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
              selectedCategory === ''
                ? 'bg-[#073B28] text-white shadow-sm'
                : 'border border-[#073B28]/15 bg-white text-[#073B28] hover:bg-[#073B28]/5'
            }`}
          >
            All Photos
          </button>
          {categories.map((cat) => {
            const key = cat.slug || String(cat.id);
            const active = selectedCategory === key;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(key);
                  setPage(1);
                }}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                  active
                    ? 'bg-[#073B28] text-white shadow-sm'
                    : 'border border-[#073B28]/15 bg-white text-[#073B28] hover:bg-[#073B28]/5'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        {/* Gallery Grid */}
        {isLoading ? (
          <CardGridSkeleton count={6} />
        ) : error ? (
          <ErrorState message={error} onRetry={() => void fetchGallery()} />
        ) : items.length === 0 ? (
          <EmptyState
            title="No photographs in this category"
            description="Upload product, equipment, or business photographs in the Admin Gallery Manager."
          />
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#073B28]/10 bg-white text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-xl"
                >
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white opacity-0 transition group-hover:opacity-100">
                    <Expand className="h-4 w-4" />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#05271D]/90 via-[#05271D]/45 to-transparent p-4 text-white">
                    {item.categoryName && (
                      <span className="inline-block rounded-full bg-[#C69A48]/25 px-2.5 py-0.5 text-[10px] font-bold text-[#C69A48]">
                        {item.categoryName}
                      </span>
                    )}
                    <h2 className="mt-1 font-display text-sm font-bold">
                      {item.title}
                    </h2>
                    {item.caption && (
                      <p className="mt-0.5 text-xs text-white/75 line-clamp-1">
                        {item.caption}
                      </p>
                    )}
                  </div>
                </button>
              ))}
            </div>

            <Pagination
              pagination={pagination}
              onPageChange={(nextPage) => {
                setPage(nextPage);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </>
        )}
      </div>

      <LightboxModal
        items={items}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </div>
  );
}
