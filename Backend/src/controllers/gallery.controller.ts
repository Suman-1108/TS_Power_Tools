import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Gallery, GalleryCategory } from '../models';
import { ApiError } from '../utils/ApiError';
import { sendSuccess } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { buildPublicUploadPath, deleteUploadedFile } from '../utils/fileCleanup';
import { escapeRegex, toSlug } from '../utils/sanitize';
import { serializeGalleryItem } from '../utils/serializers';

export const listGalleryCategories = asyncHandler(
  async (_req: Request, res: Response) => {
    const categories = await GalleryCategory.find({ isActive: true }).sort({
      name: 1,
    });
    return sendSuccess(
      res,
      200,
      'Gallery categories retrieved successfully',
      categories.map((c) => c.toJSON())
    );
  }
);

export const createGalleryCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const { name, slug, description } = req.body as {
      name: string;
      slug?: string;
      description?: string;
    };
    const finalSlug = toSlug(slug || name);
    if (!finalSlug) {
      throw new ApiError(400, 'Valid category slug is required');
    }

    const category = await GalleryCategory.create({
      name: name.trim(),
      slug: finalSlug,
      description: description?.trim() || '',
    });

    return sendSuccess(
      res,
      201,
      'Gallery category created successfully',
      category.toJSON()
    );
  }
);

export const deleteGalleryCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    if (!mongoose.isValidObjectId(id)) {
      throw new ApiError(400, 'Invalid gallery category ID');
    }

    const usedCount = await Gallery.countDocuments({ category: id });
    if (usedCount > 0) {
      throw new ApiError(
        409,
        `Cannot delete gallery category with ${usedCount} existing photo(s).`
      );
    }

    const deleted = await GalleryCategory.findByIdAndDelete(id);
    if (!deleted) {
      throw new ApiError(404, 'Gallery category not found');
    }

    return sendSuccess(res, 200, 'Gallery category deleted successfully', null);
  }
);

export const listGalleryItems = asyncHandler(
  async (req: Request, res: Response) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 24));
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = { status: 'active' };

    const catParam = (req.query.category || req.query.categoryId) as
      | string
      | undefined;
    if (catParam && catParam.trim()) {
      const raw = catParam.trim();
      if (mongoose.isValidObjectId(raw)) {
        filter.category = new mongoose.Types.ObjectId(raw);
      } else {
        const cat = await GalleryCategory.findOne({
          $or: [
            { slug: raw.toLowerCase() },
            { name: new RegExp(`^${escapeRegex(raw)}$`, 'i') },
          ],
        });
        filter.category = cat ? cat._id : new mongoose.Types.ObjectId();
      }
    }

    const [items, total] = await Promise.all([
      Gallery.find(filter)
        .populate('category', 'name slug')
        .sort({ displayOrder: 1, createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Gallery.countDocuments(filter),
    ]);

    return sendSuccess(
      res,
      200,
      'Gallery items retrieved successfully',
      items.map(serializeGalleryItem),
      {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      }
    );
  }
);

export const createGalleryItem = asyncHandler(
  async (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const title = String(body.title || '').trim();
    const categoryInput = String(body.categoryId || body.category || '').trim();

    if (!title || title.length < 2) {
      throw new ApiError(400, 'Photo title is required');
    }
    if (!categoryInput || !mongoose.isValidObjectId(categoryInput)) {
      throw new ApiError(400, 'Valid gallery category ID is required');
    }

    const categoryExists = await GalleryCategory.findById(categoryInput);
    if (!categoryExists) {
      throw new ApiError(404, 'Gallery category not found');
    }

    const files: Express.Multer.File[] = [];
    if (req.file) files.push(req.file);
    if (Array.isArray(req.files)) {
      files.push(...(req.files as Express.Multer.File[]));
    } else if (req.files && typeof req.files === 'object') {
      Object.values(req.files).forEach((arr) => {
        if (Array.isArray(arr)) files.push(...arr);
      });
    }

    if (files.length === 0) {
      throw new ApiError(400, 'Please upload at least one gallery image');
    }

    const featured = body.featured === true || body.featured === 'true';
    const caption = String(body.caption || '').trim();
    const altText = String(body.altText || title).trim();
    const displayOrder = Number(body.displayOrder) || 0;

    const createdDocs = await Promise.all(
      files.map((file, idx) =>
        Gallery.create({
          title: files.length > 1 ? `${title} (${idx + 1})` : title,
          image: buildPublicUploadPath('gallery', file.filename),
          category: categoryExists._id,
          altText,
          caption,
          featured,
          displayOrder: displayOrder + idx,
          status: 'active',
        })
      )
    );

    const populated = await Gallery.find({
      _id: { $in: createdDocs.map((d) => d._id) },
    }).populate('category', 'name slug');

    const responseData =
      files.length === 1
        ? serializeGalleryItem(populated[0])
        : populated.map(serializeGalleryItem);

    return sendSuccess(
      res,
      201,
      'Gallery photo uploaded successfully',
      responseData
    );
  }
);

export const updateGalleryItem = asyncHandler(
  async (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    if (!mongoose.isValidObjectId(id)) {
      throw new ApiError(400, 'Invalid gallery item ID');
    }

    const item = await Gallery.findById(id);
    if (!item) {
      throw new ApiError(404, 'Gallery item not found');
    }

    const body = req.body as Record<string, unknown>;
    if (body.title !== undefined) item.title = String(body.title).trim();
    if (body.caption !== undefined) item.caption = String(body.caption).trim();
    if (body.altText !== undefined) item.altText = String(body.altText).trim();
    if (body.featured !== undefined) {
      item.featured = body.featured === true || body.featured === 'true';
    }
    if (body.displayOrder !== undefined) {
      item.displayOrder = Number(body.displayOrder) || 0;
    }
    if (body.categoryId !== undefined || body.category !== undefined) {
      const catId = String(body.categoryId ?? body.category);
      if (!mongoose.isValidObjectId(catId)) {
        throw new ApiError(400, 'Invalid gallery category ID');
      }
      item.category = new mongoose.Types.ObjectId(catId);
    }

    let oldImage: string | undefined;
    const uploadedFile =
      req.file ||
      (Array.isArray(req.files)
        ? (req.files[0] as Express.Multer.File | undefined)
        : undefined);

    if (uploadedFile) {
      oldImage = item.image;
      item.image = buildPublicUploadPath('gallery', uploadedFile.filename);
    }

    await item.save();
    if (oldImage) {
      await deleteUploadedFile(oldImage);
    }

    const populated = await item.populate('category', 'name slug');
    return sendSuccess(
      res,
      200,
      'Gallery photo updated successfully',
      serializeGalleryItem(populated)
    );
  }
);

export const deleteGalleryItem = asyncHandler(
  async (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    if (!mongoose.isValidObjectId(id)) {
      throw new ApiError(400, 'Invalid gallery item ID');
    }

    const item = await Gallery.findByIdAndDelete(id);
    if (!item) {
      throw new ApiError(404, 'Gallery item not found');
    }

    await deleteUploadedFile(item.image);
    return sendSuccess(res, 200, 'Gallery photo deleted successfully', null);
  }
);
