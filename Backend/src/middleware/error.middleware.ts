import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import multer from 'multer';
import { env } from '../config/environment';
import { ApiError } from '../utils/ApiError';

export function notFoundHandler(req: Request, _res: Response, next: NextFunction) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: err.errors,
    });
  }

  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Uploaded file exceeds the 10 MB size limit'
        : err.code === 'LIMIT_FILE_COUNT'
        ? 'Too many files uploaded at once'
        : err.message;
    return res.status(400).json({
      success: false,
      message,
      errors: [],
    });
  }

  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({
      success: false,
      message: `Invalid identifier format for field "${err.path}"`,
      errors: [{ field: err.path, message: 'Invalid MongoDB ObjectId' }],
    });
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return res.status(400).json({
      success: false,
      message: 'Database validation failed',
      errors,
    });
  }

  if (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: number }).code === 11000
  ) {
    const keyValue = (err as { keyValue?: Record<string, unknown> }).keyValue;
    const duplicateFields = keyValue ? Object.keys(keyValue).join(', ') : 'field';
    return res.status(409).json({
      success: false,
      message: `Duplicate value for ${duplicateFields}. Please use a unique value.`,
      errors: [{ field: duplicateFields, message: 'Already exists' }],
    });
  }

  if (env.NODE_ENV !== 'production' && env.NODE_ENV !== 'test') {
    console.error('[Unhandled Error]:', err);
  }

  return res.status(500).json({
    success: false,
    message: 'Internal server error',
    errors: [],
  });
}
