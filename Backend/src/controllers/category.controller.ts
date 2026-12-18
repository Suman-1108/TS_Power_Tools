import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Category, Product } from '../models';
import { ApiError } from '../utils/ApiError';
import { sendSuccess } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { buildPublicUploadPath, deleteUploadedFile } from '../utils/fileCleanup';
import { escapeRegex, toSlug } from '../utils/sanitize';
import { serializeCategory } from '../utils/serializers';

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

export const listCategories = asyncHandler(async (req: Request, res: Response) => {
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

  const [categories, total, counts] = await Promise.all([
    Category.find(filter)
      .sort({ displayOrder: 1, name: 1 })
      .skip(skip)
      .limit(limit),
    Category.countDocuments(filter),
    Product.aggregate<{ _id: mongoose.Types.ObjectId; count: number }>([
      { $match: { status: 'active' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]),
  ]);

  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
  const serialized = categories.map((cat) =>
    serializeCategory(cat, countMap.get(String(cat._id)) ?? 0)
  );

  return sendSuccess(
    res,
    200,
    'Categories retrieved successfully',
    serialized,
    {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    }
  );
});

export const getCategoryBySlug = asyncHandler(async (req: Request, res: Response) => {
  const slug = String(req.params.slug || '').trim().toLowerCase();
  const category = await Category.findOne({ slug });
  if (!category) {
    throw new ApiError(404, 'Category not found');
  }
  const count = await Product.countDocuments({
    category: category._id,
    status: 'active',
  });
  return sendSuccess(
    res,
    200,
    'Category retrieved successfully',
    serializeCategory(category, count)
  );
});

export const createCategory = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as Record<string, unknown>;
  const name = String(body.name || '').trim();
  const slug = toSlug(String(body.slug || name));

  if (!name || name.length < 2) {
    throw new ApiError(400, 'Category name is required');
  }
  if (!slug) {
    throw new ApiError(400, 'Valid category slug is required');
  }

  const image = req.file
    ? buildPublicUploadPath('categories', req.file.filename)
    : null;

  const category = await Category.create({
    name,
    slug,
    description: String(body.description || '').trim(),
    image,
    status: parseActiveStatus(body, true),
    displayOrder: Number(body.displayOrder) || 0,
  });

  return sendSuccess(
    res,
    201,
    'Category created successfully',
    serializeCategory(category, 0)
  );
});

export const updateCategory = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id || '');
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid category ID');
  }

  const category = await Category.findById(id);
  if (!category) {
    throw new ApiError(404, 'Category not found');
  }

  const body = req.body as Record<string, unknown>;
  if (body.name !== undefined) {
    const name = String(body.name).trim();
    if (name.length < 2) throw new ApiError(400, 'Category name is too short');
    category.name = name;
  }
  if (body.slug !== undefined) {
    const slug = toSlug(String(body.slug));
    if (!slug) throw new ApiError(400, 'Invalid category slug');
    category.slug = slug;
  }
  if (body.description !== undefined) {
    category.description = String(body.description).trim();
  }
  if (body.displayOrder !== undefined) {
    category.displayOrder = Number(body.displayOrder) || 0;
  }
  if (body.status !== undefined || body.isActive !== undefined) {
    category.status = parseActiveStatus(body, category.status === 'active');
  }

  let oldImage: string | null | undefined;
  if (req.file) {
    oldImage = category.image;
    category.image = buildPublicUploadPath('categories', req.file.filename);
  }

  await category.save();
  if (oldImage) {
    await deleteUploadedFile(oldImage);
  }

  return sendSuccess(
    res,
    200,
    'Category updated successfully',
    serializeCategory(category)
  );
});

export const toggleCategoryStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    if (!mongoose.isValidObjectId(id)) {
      throw new ApiError(400, 'Invalid category ID');
    }

    const category = await Category.findById(id);
    if (!category) {
      throw new ApiError(404, 'Category not found');
    }

    const isActive =
      req.body.isActive !== undefined
        ? Boolean(req.body.isActive)
        : category.status !== 'active';

    category.status = isActive ? 'active' : 'inactive';
    await category.save();

    return sendSuccess(
      res,
      200,
      'Category status updated',
      serializeCategory(category)
    );
  }
);

export const deleteCategory = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id || '');
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid category ID');
  }

  const category = await Category.findById(id);
  if (!category) {
    throw new ApiError(404, 'Category not found');
  }

  const assignedProductsCount = await Product.countDocuments({
    category: category._id,
  });

  if (assignedProductsCount > 0) {
    const reassignTo = String(
      req.query.reassignTo || req.body?.reassignTo || ''
    ).trim();

    if (!reassignTo || !mongoose.isValidObjectId(reassignTo) || reassignTo === id) {
      throw new ApiError(
        409,
        `Cannot delete category assigned to ${assignedProductsCount} product(s). Reassign products first or provide a valid reassignTo category ID.`
      );
    }

    const targetCategory = await Category.findById(reassignTo);
    if (!targetCategory) {
      throw new ApiError(404, 'Target reassignment category not found');
    }

    await Product.updateMany(
      { category: category._id },
      { $set: { category: targetCategory._id } }
    );
  }

  await category.deleteOne();
  if (category.image) {
    await deleteUploadedFile(category.image);
  }

  return sendSuccess(res, 200, 'Category deleted successfully', null);
});
