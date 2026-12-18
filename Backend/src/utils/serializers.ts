import type { IBrand, ICategory, IGallery, IGalleryCategory, IProduct, ISetting } from '../models';

interface PopulatedRef {
  _id: unknown;
  name?: string;
  slug?: string;
  logo?: string | null;
}

export function serializeProduct(doc: IProduct) {
  const cat = doc.category as unknown as PopulatedRef | unknown;
  const brand = doc.brand as unknown as PopulatedRef | unknown;

  const isPopulatedCat =
    cat && typeof cat === 'object' && '_id' in (cat as object) && 'name' in (cat as object);
  const isPopulatedBrand =
    brand && typeof brand === 'object' && '_id' in (brand as object) && 'name' in (brand as object);

  const catObj = isPopulatedCat ? (cat as PopulatedRef) : null;
  const brandObj = isPopulatedBrand ? (brand as PopulatedRef) : null;

  const images = (doc.images || []).map((img) => ({
    id: img._id ? String(img._id) : undefined,
    url: img.url,
    altText: img.altText || doc.name,
    isPrimary: Boolean(img.isPrimary),
  }));

  return {
    id: String(doc._id),
    name: doc.name,
    slug: doc.slug,
    description: doc.description,
    shortDescription: doc.shortDescription || '',
    modelNumber: doc.modelNumber,
    model: doc.modelNumber,
    category: catObj ? String(catObj._id) : String(doc.category),
    categoryId: catObj ? String(catObj._id) : String(doc.category),
    categoryName: catObj?.name,
    categorySlug: catObj?.slug,
    brand: brandObj ? String(brandObj._id) : String(doc.brand),
    brandId: brandObj ? String(brandObj._id) : String(doc.brand),
    brandName: brandObj?.name,
    brandSlug: brandObj?.slug,
    brandLogoUrl: brandObj?.logo ?? null,
    specifications: doc.specifications || [],
    images,
    featuredImage: doc.featuredImage || images[0]?.url || null,
    isFeatured: doc.isFeatured,
    featured: doc.isFeatured,
    isAvailable: doc.isAvailable,
    availabilityStatus: doc.availabilityStatus,
    status: doc.status,
    isActive: doc.status === 'active',
    seoTitle: doc.seoTitle || '',
    seoDescription: doc.seoDescription || '',
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export function serializeCategory(doc: ICategory, productCount?: number) {
  return {
    id: String(doc._id),
    name: doc.name,
    slug: doc.slug,
    description: doc.description || '',
    image: doc.image ?? null,
    imageUrl: doc.image ?? null,
    status: doc.status,
    isActive: doc.status === 'active',
    displayOrder: doc.displayOrder,
    ...(typeof productCount === 'number' ? { productCount } : {}),
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export function serializeBrand(doc: IBrand, productCount?: number) {
  return {
    id: String(doc._id),
    name: doc.name,
    slug: doc.slug,
    description: doc.description || '',
    logo: doc.logo ?? null,
    logoUrl: doc.logo ?? null,
    status: doc.status,
    isActive: doc.status === 'active',
    ...(typeof productCount === 'number' ? { productCount } : {}),
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export function serializeGalleryItem(doc: IGallery) {
  const cat = doc.category as unknown as IGalleryCategory | unknown;
  const isPopulatedCat =
    cat && typeof cat === 'object' && '_id' in (cat as object) && 'name' in (cat as object);
  const catObj = isPopulatedCat ? (cat as IGalleryCategory) : null;

  return {
    id: String(doc._id),
    title: doc.title,
    image: doc.image,
    imageUrl: doc.image,
    category: catObj ? String(catObj._id) : String(doc.category),
    categoryId: catObj ? String(catObj._id) : String(doc.category),
    categoryName: catObj?.name,
    categorySlug: catObj?.slug,
    altText: doc.altText || doc.title,
    caption: doc.caption || '',
    featured: doc.featured,
    displayOrder: doc.displayOrder,
    status: doc.status,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export function serializeWebsiteSettings(doc: ISetting) {
  return {
    companyName: doc.companyName,
    businessName: doc.companyName,
    tagline: doc.tagline,
    heroHeading: doc.heroHeading,
    heroSubheading: doc.heroSubheading,
    aboutSummary: doc.aboutSummary,
    mission: doc.mission,
    vision: doc.vision,
    openingDate: doc.openingDate,
    establishedDate: doc.openingDate,
    gstin: doc.gstin || '',
    logo: doc.logo ?? null,
    logoUrl: doc.logo ?? null,
    seoTitle: doc.seoTitle || '',
    seoDescription: doc.seoDescription || '',
    phone: doc.phone,
    email: doc.email,
    address: doc.address,
    businessHours: doc.businessHours,
    mapEmbedUrl: doc.mapEmbedUrl,
    instagramUrl: doc.instagramUrl,
    youtubeUrl: doc.youtubeUrl,
    whatsappNumber: doc.whatsappNumber,
    whatsappDisplay: doc.whatsappDisplay,
    updatedAt: doc.updatedAt,
  };
}

export function serializeContactInfo(doc: ISetting) {
  return {
    phone: doc.phone,
    whatsappDisplay: doc.whatsappDisplay,
    whatsappNumber: doc.whatsappNumber,
    email: doc.email,
    address: doc.address,
    businessHours: doc.businessHours,
    mapEmbedUrl: doc.mapEmbedUrl,
    instagramUrl: doc.instagramUrl,
    youtubeUrl: doc.youtubeUrl,
  };
}
