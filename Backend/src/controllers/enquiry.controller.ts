import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Enquiry, type EnquiryStatus } from '../models';
import { ApiError } from '../utils/ApiError';
import { sendSuccess } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { sendEnquiryNotification } from '../utils/mailer';
import { escapeRegex } from '../utils/sanitize';

export const createEnquiry = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as {
    customerName: string;
    phone: string;
    email?: string;
    enquiryType?: string;
    productOrService?: string;
    product?: string;
    productId?: string;
    service?: string;
    serviceId?: string;
    message: string;
  };

  const enquiryType = (body.enquiryType || body.productOrService || '').trim();
  const productRef = body.product || body.productId;
  const serviceRef = body.service || body.serviceId;

  const productObjectId =
    productRef && mongoose.isValidObjectId(productRef)
      ? new mongoose.Types.ObjectId(productRef)
      : null;

  const serviceObjectId =
    serviceRef && mongoose.isValidObjectId(serviceRef)
      ? new mongoose.Types.ObjectId(serviceRef)
      : null;

  const enquiry = await Enquiry.create({
    customerName: body.customerName,
    phone: body.phone,
    email: body.email || '',
    enquiryType,
    product: productObjectId,
    service: serviceObjectId,
    message: body.message,
    status: 'New',
  });

  // Fire-and-forget notification email (never blocks response)
  void sendEnquiryNotification({
    customerName: enquiry.customerName,
    phone: enquiry.phone,
    email: enquiry.email,
    enquiryType: enquiry.enquiryType,
    message: enquiry.message,
  });

  return sendSuccess(
    res,
    201,
    'Enquiry submitted successfully',
    enquiry.toJSON()
  );
});

export const listEnquiries = asyncHandler(async (req: Request, res: Response) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 15));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};
  const status = req.query.status as string | undefined;
  if (
    status &&
    ['New', 'Contacted', 'In Progress', 'Completed'].includes(status)
  ) {
    filter.status = status;
  }

  const search = req.query.search as string | undefined;
  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [
      { customerName: regex },
      { phone: regex },
      { email: regex },
      { enquiryType: regex },
      { message: regex },
    ];
  }

  const [items, total] = await Promise.all([
    Enquiry.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Enquiry.countDocuments(filter),
  ]);

  return sendSuccess(
    res,
    200,
    'Enquiries retrieved successfully',
    items.map((item) => item.toJSON()),
    {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    }
  );
});

export const getEnquiryById = asyncHandler(
  async (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    if (!mongoose.isValidObjectId(id)) {
      throw new ApiError(400, 'Invalid enquiry ID');
    }

    const enquiry = await Enquiry.findById(id)
      .populate('product', 'name slug modelNumber')
      .populate('service', 'title slug');

    if (!enquiry) {
      throw new ApiError(404, 'Enquiry not found');
    }

    return sendSuccess(
      res,
      200,
      'Enquiry retrieved successfully',
      enquiry.toJSON()
    );
  }
);

export const updateEnquiry = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id || '');
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid enquiry ID');
  }

  const enquiry = await Enquiry.findById(id);
  if (!enquiry) {
    throw new ApiError(404, 'Enquiry not found');
  }

  const body = req.body as {
    status: EnquiryStatus;
    adminNotes?: string;
    internalNotes?: string;
  };

  enquiry.status = body.status;
  if (body.adminNotes !== undefined || body.internalNotes !== undefined) {
    enquiry.adminNotes = body.adminNotes ?? body.internalNotes ?? '';
  }

  await enquiry.save();
  return sendSuccess(res, 200, 'Enquiry updated successfully', enquiry.toJSON());
});

export const updateEnquiryStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    if (!mongoose.isValidObjectId(id)) {
      throw new ApiError(400, 'Invalid enquiry ID');
    }

    const enquiry = await Enquiry.findByIdAndUpdate(
      id,
      { status: req.body.status as EnquiryStatus },
      { returnDocument: 'after', runValidators: true }
    );

    if (!enquiry) {
      throw new ApiError(404, 'Enquiry not found');
    }

    return sendSuccess(
      res,
      200,
      'Enquiry status updated successfully',
      enquiry.toJSON()
    );
  }
);

export const updateEnquiryNotes = asyncHandler(
  async (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    if (!mongoose.isValidObjectId(id)) {
      throw new ApiError(400, 'Invalid enquiry ID');
    }

    const notes = String(
      req.body.adminNotes ?? req.body.internalNotes ?? ''
    ).trim();

    const enquiry = await Enquiry.findByIdAndUpdate(
      id,
      { adminNotes: notes },
      { returnDocument: 'after', runValidators: true }
    );

    if (!enquiry) {
      throw new ApiError(404, 'Enquiry not found');
    }

    return sendSuccess(
      res,
      200,
      'Enquiry notes updated successfully',
      enquiry.toJSON()
    );
  }
);

export const deleteEnquiry = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id || '');
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid enquiry ID');
  }

  const enquiry = await Enquiry.findByIdAndDelete(id);
  if (!enquiry) {
    throw new ApiError(404, 'Enquiry not found');
  }

  return sendSuccess(res, 200, 'Enquiry deleted successfully', null);
});
