import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Service } from '../models';
import { ApiError } from '../utils/ApiError';
import { sendSuccess } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { buildPublicUploadPath, deleteUploadedFile } from '../utils/fileCleanup';
import { escapeRegex, toSlug } from '../utils/sanitize';

function parseHighlights(raw: unknown): string[] {
  if (!raw) return [];
  let parsed = raw;
  if (typeof raw === 'string') {
    try {
      parsed = JSON.parse(raw);
    } catch {
      return raw
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  if (!Array.isArray(parsed)) return [];
  return parsed.map((item) => String(item).trim()).filter(Boolean);
}

export const listServices = asyncHandler(async (req: Request, res: Response) => {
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
    filter.title = new RegExp(escapeRegex(search.trim()), 'i');
  }

  const [items, total] = await Promise.all([
    Service.find(filter)
      .sort({ displayOrder: 1, createdAt: 1 })
      .skip(skip)
      .limit(limit),
    Service.countDocuments(filter),
  ]);

  return sendSuccess(
    res,
    200,
    'Services retrieved successfully',
    items.map((item) => item.toJSON()),
    {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    }
  );
});

export const getServiceBySlug = asyncHandler(
  async (req: Request, res: Response) => {
    const slug = String(req.params.slug || '').trim().toLowerCase();
    const service = await Service.findOne({ slug });
    if (!service) {
      throw new ApiError(404, 'Service not found');
    }
    return sendSuccess(
      res,
      200,
      'Service retrieved successfully',
      service.toJSON()
    );
  }
);

export const createService = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as Record<string, unknown>;
  const title = String(body.title || '').trim();
  const slug = toSlug(String(body.slug || title));
  const shortDescription = String(body.shortDescription || '').trim();
  const description = String(body.description || '').trim();

  if (!title || title.length < 2) {
    throw new ApiError(400, 'Service title is required');
  }
  if (!slug) {
    throw new ApiError(400, 'Valid service slug is required');
  }
  if (!description || description.length < 5) {
    throw new ApiError(400, 'Service description is required');
  }

  const isActive =
    body.isActive !== undefined
      ? body.isActive === true || body.isActive === 'true'
      : body.status !== 'inactive';

  const image = req.file
    ? buildPublicUploadPath('services', req.file.filename)
    : null;

  const service = await Service.create({
    title,
    slug,
    shortDescription,
    description,
    highlights: parseHighlights(body.highlights),
    image,
    status: isActive ? 'active' : 'inactive',
    displayOrder: Number(body.displayOrder) || 0,
  });

  return sendSuccess(
    res,
    201,
    'Service created successfully',
    service.toJSON()
  );
});

export const updateService = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id || '');
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid service ID');
  }

  const service = await Service.findById(id);
  if (!service) {
    throw new ApiError(404, 'Service not found');
  }

  const body = req.body as Record<string, unknown>;
  if (body.title !== undefined) service.title = String(body.title).trim();
  if (body.slug !== undefined) service.slug = toSlug(String(body.slug));
  if (body.shortDescription !== undefined) {
    service.shortDescription = String(body.shortDescription).trim();
  }
  if (body.description !== undefined) {
    service.description = String(body.description).trim();
  }
  if (body.highlights !== undefined) {
    service.highlights = parseHighlights(body.highlights);
  }
  if (body.displayOrder !== undefined) {
    service.displayOrder = Number(body.displayOrder) || 0;
  }
  if (body.isActive !== undefined || body.status !== undefined) {
    const isActive =
      body.isActive !== undefined
        ? body.isActive === true || body.isActive === 'true'
        : body.status !== 'inactive';
    service.status = isActive ? 'active' : 'inactive';
  }

  let oldImage: string | null | undefined;
  if (req.file) {
    oldImage = service.image;
    service.image = buildPublicUploadPath('services', req.file.filename);
  }

  await service.save();
  if (oldImage) {
    await deleteUploadedFile(oldImage);
  }

  return sendSuccess(
    res,
    200,
    'Service updated successfully',
    service.toJSON()
  );
});

export const toggleServiceStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    if (!mongoose.isValidObjectId(id)) {
      throw new ApiError(400, 'Invalid service ID');
    }

    const service = await Service.findById(id);
    if (!service) {
      throw new ApiError(404, 'Service not found');
    }

    const isActive =
      req.body.isActive !== undefined
        ? Boolean(req.body.isActive)
        : service.status !== 'active';

    service.status = isActive ? 'active' : 'inactive';
    await service.save();

    return sendSuccess(
      res,
      200,
      'Service status updated',
      service.toJSON()
    );
  }
);

export const deleteService = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id || '');
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid service ID');
  }

  const service = await Service.findByIdAndDelete(id);
  if (!service) {
    throw new ApiError(404, 'Service not found');
  }

  if (service.image) {
    await deleteUploadedFile(service.image);
  }

  return sendSuccess(res, 200, 'Service deleted successfully', null);
});
