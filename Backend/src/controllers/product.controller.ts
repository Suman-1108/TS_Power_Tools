import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Brand, Category, Product, type AvailabilityStatus } from '../models';
import { ApiError } from '../utils/ApiError';
import { sendSuccess } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import {
  buildPublicUploadPath,
  deleteUploadedFile,
  deleteUploadedFiles,
} from '../utils/fileCleanup';
import { escapeRegex, toSlug } from '../utils/sanitize';
import { serializeProduct } from '../utils/serializers';

function parseBooleanInput(value: unknown, fallback: boolean): boolean {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    if (value.toLowerCase() === 'true') return true;
    if (value.toLowerCase() === 'false') return false;
  }
  return fallback;
}

function parseSpecificationsInput(
  raw: unknown
): Array<{ key: string; value: string }> {
  if (!raw) return [];
  let parsed = raw;
  if (typeof raw === 'string') {
    try {
      parsed = JSON.parse(raw);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(parsed)) return [];
  return parsed
    .filter(
      (item): item is { key: string; value: string } =>
        Boolean(item && typeof item === 'object' && 'key' in item && 'value' in item)
    )
    .map((item) => ({
      key: String(item.key).trim(),
      value: String(item.value).trim(),
    }))
    .filter((item) => item.key && item.value);
}

async function resolveCategoryId(raw: string): Promise<mongoose.Types.ObjectId> {
  if (mongoose.isValidObjectId(raw)) {
    const exists = await Category.findById(raw);
    if (exists) return exists._id as mongoose.Types.ObjectId;
  }
  const bySlug = await Category.findOne({
    $or: [
      { slug: raw.toLowerCase() },
      { name: new RegExp(`^${escapeRegex(raw)}$`, 'i') },
    ],
  });
  if (bySlug) return bySlug._id as mongoose.Types.ObjectId;
  throw new ApiError(400, 'Selected category does not exist');
}

async function resolveBrandId(raw: string): Promise<mongoose.Types.ObjectId> {
  if (mongoose.isValidObjectId(raw)) {
    const exists = await Brand.findById(raw);
    if (exists) return exists._id as mongoose.Types.ObjectId;
  }
  const bySlug = await Brand.findOne({
    $or: [
      { slug: raw.toLowerCase() },
      { name: new RegExp(`^${escapeRegex(raw)}$`, 'i') },
    ],
  });
  if (bySlug) return bySlug._id as mongoose.Types.ObjectId;
  throw new ApiError(400, 'Selected brand does not exist');
}

async function buildProductFilterQuery(
  query: Request['query'],
  enforceActive: boolean
): Promise<Record<string, unknown>> {
  const filter: Record<string, unknown> = {};

  if (enforceActive) {
    filter.status = 'active';
  } else if (query.isActive !== undefined) {
    filter.status =
      parseBooleanInput(query.isActive, true) ? 'active' : 'inactive';
  } else if (query.status === 'active' || query.status === 'inactive') {
    filter.status = query.status;
  }

  if (query.featured !== undefined || query.isFeatured !== undefined) {
    const isFeat = parseBooleanInput(
      query.featured ?? query.isFeatured,
      false
    );
    if (isFeat) filter.isFeatured = true;
  }

  const availability = query.availabilityStatus as string | undefined;
  if (availability && availability.trim()) {
    filter.availabilityStatus = availability.trim();
  }
  if (query.isAvailable !== undefined) {
    filter.isAvailable = parseBooleanInput(query.isAvailable, true);
  }

  const categoryParam = (query.category || query.categoryId) as string | undefined;
  if (categoryParam && categoryParam.trim()) {
    const rawCat = categoryParam.trim();
    if (mongoose.isValidObjectId(rawCat)) {
      filter.category = new mongoose.Types.ObjectId(rawCat);
    } else {
      const catDoc = await Category.findOne({
        $or: [
          { slug: rawCat.toLowerCase() },
          { name: new RegExp(`^${escapeRegex(rawCat)}$`, 'i') },
        ],
      });
      filter.category = catDoc ? catDoc._id : new mongoose.Types.ObjectId();
    }
  }

  const brandParam = (query.brand || query.brandId) as string | undefined;
  if (brandParam && brandParam.trim()) {
    const rawBrand = brandParam.trim();
    if (mongoose.isValidObjectId(rawBrand)) {
      filter.brand = new mongoose.Types.ObjectId(rawBrand);
    } else {
      const brandDoc = await Brand.findOne({
        $or: [
          { slug: rawBrand.toLowerCase() },
          { name: new RegExp(`^${escapeRegex(rawBrand)}$`, 'i') },
        ],
      });
      filter.brand = brandDoc ? brandDoc._id : new mongoose.Types.ObjectId();
    }
  }

  const search = (query.search || query.q) as string | undefined;
  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [
      { name: regex },
      { modelNumber: regex },
      { description: regex },
      { shortDescription: regex },
    ];
  }

  return filter;
}

function getSortOption(sort?: string): Record<string, 1 | -1> {
  switch (sort) {
    case 'oldest':
      return { createdAt: 1 };
    case 'name_asc':
      return { name: 1 };
    case 'name_desc':
      return { name: -1 };
    default:
      return { createdAt: -1 };
  }
}

export const listProducts = asyncHandler(async (req: Request, res: Response) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
  const skip = (page - 1) * limit;

  const isAdminRoute = req.originalUrl.includes('/admin/');
  const filter = await buildProductFilterQuery(req.query, !isAdminRoute);
  const sort = getSortOption(req.query.sort as string | undefined);

  const [items, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug')
      .populate('brand', 'name slug logo')
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  return sendSuccess(
    res,
    200,
    'Products retrieved successfully',
    items.map(serializeProduct),
    {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    }
  );
});

export const getFeaturedProducts = asyncHandler(
  async (req: Request, res: Response) => {
    const limit = Math.min(20, Math.max(1, Number(req.query.limit) || 6));
    const items = await Product.find({ status: 'active', isFeatured: true })
      .populate('category', 'name slug')
      .populate('brand', 'name slug logo')
      .sort({ createdAt: -1 })
      .limit(limit);

    return sendSuccess(
      res,
      200,
      'Featured products retrieved successfully',
      items.map(serializeProduct)
    );
  }
);

export const searchProducts = asyncHandler(
  async (req: Request, res: Response) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
    const skip = (page - 1) * limit;
    const filter = await buildProductFilterQuery(req.query, true);

    const [items, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name slug')
        .populate('brand', 'name slug logo')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Product.countDocuments(filter),
    ]);

    return sendSuccess(
      res,
      200,
      'Search results retrieved successfully',
      items.map(serializeProduct),
      {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      }
    );
  }
);

export const getProductBySlugOrId = asyncHandler(
  async (req: Request, res: Response) => {
    const rawParam = String(req.params.slug || req.params.id || '').trim();
    if (!rawParam) {
      throw new ApiError(400, 'Product identifier is required');
    }

    const query = mongoose.isValidObjectId(rawParam)
      ? { _id: rawParam }
      : { slug: rawParam.toLowerCase() };

    const product = await Product.findOne(query)
      .populate('category', 'name slug')
      .populate('brand', 'name slug logo');

    if (!product) {
      throw new ApiError(404, 'Product not found');
    }

    return sendSuccess(
      res,
      200,
      'Product retrieved successfully',
      serializeProduct(product)
    );
  }
);

export const createProduct = asyncHandler(
  async (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const name = String(body.name || '').trim();
    const rawSlug = String(body.slug || '').trim();
    const slug = toSlug(rawSlug || name);
    const description = String(body.description || '').trim();
    const modelNumber = String(body.modelNumber || body.model || '').trim();
    const categoryInput = String(body.categoryId || body.category || '').trim();
    const brandInput = String(body.brandId || body.brand || '').trim();

    if (!name || name.length < 2) {
      throw new ApiError(400, 'Product name is required');
    }
    if (!slug) {
      throw new ApiError(400, 'Valid product slug is required');
    }
    if (!description || description.length < 5) {
      throw new ApiError(400, 'Product description is required');
    }
    if (!modelNumber) {
      throw new ApiError(400, 'Product model number is required');
    }
    if (!categoryInput || !brandInput) {
      throw new ApiError(400, 'Category and Brand are required');
    }

    const [categoryId, brandId] = await Promise.all([
      resolveCategoryId(categoryInput),
      resolveBrandId(brandInput),
    ]);

    const files = Array.isArray(req.files)
      ? (req.files as Express.Multer.File[])
      : [];

    const uploadedImages = files.map((file, idx) => ({
      url: buildPublicUploadPath('products', file.filename),
      altText: name,
      isPrimary: idx === 0,
    }));

    const availabilityStatus = (body.availabilityStatus || 'In Stock') as AvailabilityStatus;
    const isAvailable =
      body.isAvailable !== undefined
        ? parseBooleanInput(body.isAvailable, true)
        : availabilityStatus !== 'Out of Stock';

    const isActive = parseBooleanInput(
      body.isActive ?? (body.status === 'inactive' ? false : true),
      true
    );

    const product = await Product.create({
      name,
      slug,
      description,
      shortDescription: String(body.shortDescription || '').trim(),
      category: categoryId,
      brand: brandId,
      modelNumber,
      specifications: parseSpecificationsInput(body.specifications),
      images: uploadedImages,
      featuredImage: uploadedImages[0]?.url || null,
      isFeatured: parseBooleanInput(body.featured ?? body.isFeatured, false),
      isAvailable,
      availabilityStatus,
      status: isActive ? 'active' : 'inactive',
      seoTitle: String(body.seoTitle || '').trim(),
      seoDescription: String(body.seoDescription || '').trim(),
    });

    const populated = await product.populate([
      { path: 'category', select: 'name slug' },
      { path: 'brand', select: 'name slug logo' },
    ]);

    return sendSuccess(
      res,
      201,
      'Product created successfully',
      serializeProduct(populated)
    );
  }
);

export const updateProduct = asyncHandler(
  async (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    if (!mongoose.isValidObjectId(id)) {
      throw new ApiError(400, 'Invalid product ID');
    }

    const product = await Product.findById(id);
    if (!product) {
      throw new ApiError(404, 'Product not found');
    }

    const body = req.body as Record<string, unknown>;
    if (body.name !== undefined) {
      const name = String(body.name).trim();
      if (name.length < 2) throw new ApiError(400, 'Product name is too short');
      product.name = name;
    }
    if (body.slug !== undefined) {
      const slug = toSlug(String(body.slug));
      if (!slug) throw new ApiError(400, 'Invalid product slug');
      product.slug = slug;
    }
    if (body.description !== undefined) {
      product.description = String(body.description).trim();
    }
    if (body.shortDescription !== undefined) {
      product.shortDescription = String(body.shortDescription).trim();
    }
    if (body.modelNumber !== undefined || body.model !== undefined) {
      product.modelNumber = String(body.modelNumber ?? body.model).trim();
    }
    if (body.categoryId !== undefined || body.category !== undefined) {
      product.category = await resolveCategoryId(
        String(body.categoryId ?? body.category)
      );
    }
    if (body.brandId !== undefined || body.brand !== undefined) {
      product.brand = await resolveBrandId(String(body.brandId ?? body.brand));
    }
    if (body.specifications !== undefined) {
      product.specifications = parseSpecificationsInput(body.specifications);
    }
    if (body.availabilityStatus !== undefined) {
      product.availabilityStatus = body.availabilityStatus as AvailabilityStatus;
      product.isAvailable = product.availabilityStatus !== 'Out of Stock';
    }
    if (body.isAvailable !== undefined) {
      product.isAvailable = parseBooleanInput(body.isAvailable, true);
    }
    if (body.featured !== undefined || body.isFeatured !== undefined) {
      product.isFeatured = parseBooleanInput(
        body.featured ?? body.isFeatured,
        false
      );
    }
    if (body.isActive !== undefined || body.status !== undefined) {
      const active =
        body.isActive !== undefined
          ? parseBooleanInput(body.isActive, true)
          : body.status !== 'inactive';
      product.status = active ? 'active' : 'inactive';
    }
    if (body.seoTitle !== undefined) {
      product.seoTitle = String(body.seoTitle).trim();
    }
    if (body.seoDescription !== undefined) {
      product.seoDescription = String(body.seoDescription).trim();
    }

    const files = Array.isArray(req.files)
      ? (req.files as Express.Multer.File[])
      : [];

    if (files.length > 0) {
      const newImages = files.map((file, idx) => ({
        url: buildPublicUploadPath('products', file.filename),
        altText: product.name,
        isPrimary: product.images.length === 0 && idx === 0,
      }));
      product.images.push(...newImages);
      if (!product.featuredImage && newImages[0]) {
        product.featuredImage = newImages[0].url;
      }
    }

    await product.save();
    const populated = await product.populate([
      { path: 'category', select: 'name slug' },
      { path: 'brand', select: 'name slug logo' },
    ]);

    return sendSuccess(
      res,
      200,
      'Product updated successfully',
      serializeProduct(populated)
    );
  }
);

export const deleteProduct = asyncHandler(
  async (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    if (!mongoose.isValidObjectId(id)) {
      throw new ApiError(400, 'Invalid product ID');
    }

    const product = await Product.findByIdAndDelete(id);
    if (!product) {
      throw new ApiError(404, 'Product not found');
    }

    const imagePaths = [
      product.featuredImage,
      ...(product.images || []).map((img) => img.url),
    ];
    await deleteUploadedFiles(imagePaths);

    return sendSuccess(res, 200, 'Product deleted successfully', null);
  }
);

export const deleteProductImage = asyncHandler(
  async (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    const imageId = String(req.params.imageId || '');

    if (!mongoose.isValidObjectId(id) || !mongoose.isValidObjectId(imageId)) {
      throw new ApiError(400, 'Invalid product or image ID');
    }

    const product = await Product.findById(id);
    if (!product) {
      throw new ApiError(404, 'Product not found');
    }

    const targetImg = product.images.find(
      (img) => String(img._id) === imageId
    );
    if (!targetImg) {
      throw new ApiError(404, 'Product image not found');
    }

    product.images = product.images.filter(
      (img) => String(img._id) !== imageId
    );
    if (product.featuredImage === targetImg.url) {
      product.featuredImage = product.images[0]?.url || null;
    }

    await product.save();
    await deleteUploadedFile(targetImg.url);

    return sendSuccess(res, 200, 'Product image deleted successfully', null);
  }
);
