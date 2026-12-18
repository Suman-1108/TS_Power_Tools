import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Brand, Product } from '../models';
import { ApiError } from '../utils/ApiError';
import { sendSuccess } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { buildPublicUploadPath, deleteUploadedFile } from '../utils/fileCleanup';
import { escapeRegex, toSlug } from '../utils/sanitize';
import { serializeBrand } from '../utils/serializers';

function parseActiveStatus(body: Record<string, unknown>, fallback = true): 'active' | 'inactive' {
  if (body.status === 'active' || body.status === 'inactive') {
    return body.status;
  }
  if (body.isActive !== undefined) {
    const val = body.isActive === true || body.isActive === 'true';
    return val ? 'active' : 'inactive';
  }
  return fallback ? 'active' : 'inactive';
}

export const listBrands = asyncHandler(async (req: Request, res: Response) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
  const skip = (page - 1) * limit;

  const isAdminRoute = req.originalUrl.includes('/admin/');
  const filter: Record<string, unknown> = {};

  if (!isAdminRoute) {
    filter.status = 'active';
  } else if (req.query.isActive !== undefined) {
    filter.status = req.query.isActive === 'true' ? 'active' : 'inactive';
  }

  const search = req.query.search as string | undefined;
  if (search && search.trim()) {
    filter.name = new RegExp(escapeRegex(search.trim()), 'i');
  }

  const [brands, total, counts] = await Promise.all([
    Brand.find(filter).sort({ name: 1 }).skip(skip).limit(limit),
    Brand.countDocuments(filter),
    Product.aggregate<{ _id: mongoose.Types.ObjectId; count: number }>([
      { $match: { status: 'active' } },
      { $group: { _id: '$brand', count: { $sum: 1 } } },
    ]),
  ]);

  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
  const serialized = brands.map((brand) =>
    serializeBrand(brand, countMap.get(String(brand._id)) ?? 0)
  );

  return sendSuccess(
    res,
    200,
    'Brands retrieved successfully',
    serialized,
    {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    }
  );
});

export const getBrandBySlug = asyncHandler(async (req: Request, res: Response) => {
  const slug = String(req.params.slug || '').trim().toLowerCase();
  const brand = await Brand.findOne({ slug });
  if (!brand) {
    throw new ApiError(404, 'Brand not found');
  }
  const count = await Product.countDocuments({
    brand: brand._id,
    status: 'active',
  });
  return sendSuccess(
    res,
    200,
    'Brand retrieved successfully',
    serializeBrand(brand, count)
  );
});

export const createBrand = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as Record<string, unknown>;
  const name = String(body.name || '').trim();
  const slug = toSlug(String(body.slug || name));

  if (!name || name.length < 2) {
    throw new ApiError(400, 'Brand name is required');
  }
  if (!slug) {
    throw new ApiError(400, 'Valid brand slug is required');
  }

  const logo = req.file
    ? buildPublicUploadPath('brands', req.file.filename)
    : null;

  const brand = await Brand.create({
    name,
    slug,
    description: String(body.description || '').trim(),
    logo,
    status: parseActiveStatus(body, true),
  });

  return sendSuccess(
    res,
    201,
    'Brand created successfully',
    serializeBrand(brand, 0)
  );
});

export const updateBrand = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id || '');
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid brand ID');
  }

  const brand = await Brand.findById(id);
  if (!brand) {
    throw new ApiError(404, 'Brand not found');
  }

  const body = req.body as Record<string, unknown>;
  if (body.name !== undefined) {
    const name = String(body.name).trim();
    if (name.length < 2) throw new ApiError(400, 'Brand name is too short');
    brand.name = name;
  }
  if (body.slug !== undefined) {
    const slug = toSlug(String(body.slug));
    if (!slug) throw new ApiError(400, 'Invalid brand slug');
    brand.slug = slug;
  }
  if (body.description !== undefined) {
    brand.description = String(body.description).trim();
  }
  if (body.status !== undefined || body.isActive !== undefined) {
    brand.status = parseActiveStatus(body, brand.status === 'active');
  }

  let oldLogo: string | null | undefined;
  if (req.file) {
    oldLogo = brand.logo;
    brand.logo = buildPublicUploadPath('brands', req.file.filename);
  }

  await brand.save();
  if (oldLogo) {
    await deleteUploadedFile(oldLogo);
  }

  return sendSuccess(
    res,
    200,
    'Brand updated successfully',
    serializeBrand(brand)
  );
});

export const toggleBrandStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    if (!mongoose.isValidObjectId(id)) {
      throw new ApiError(400, 'Invalid brand ID');
    }

    const brand = await Brand.findById(id);
    if (!brand) {
      throw new ApiError(404, 'Brand not found');
    }

    const isActive =
      req.body.isActive !== undefined
        ? Boolean(req.body.isActive)
        : brand.status !== 'active';

    brand.status = isActive ? 'active' : 'inactive';
    await brand.save();

    return sendSuccess(res, 200, 'Brand status updated', serializeBrand(brand));
  }
);

export const deleteBrand = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id || '');
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid brand ID');
  }

  const brand = await Brand.findById(id);
  if (!brand) {
    throw new ApiError(404, 'Brand not found');
  }

  const assignedCount = await Product.countDocuments({ brand: brand._id });
  if (assignedCount > 0) {
    throw new ApiError(
      409,
      `Cannot delete brand assigned to ${assignedCount} product(s).`
    );
  }

  await brand.deleteOne();
  if (brand.logo) {
    await deleteUploadedFile(brand.logo);
  }

  return sendSuccess(res, 200, 'Brand deleted successfully', null);
});
