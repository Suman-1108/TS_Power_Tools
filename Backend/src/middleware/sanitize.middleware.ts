import type { NextFunction, Request, Response } from 'express';
import { sanitizeMongoPayload } from '../utils/sanitize';

export function sanitizeRequestInputs(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeMongoPayload(req.body);
  }
  if (req.params && typeof req.params === 'object') {
    req.params = sanitizeMongoPayload(req.params);
  }
  next();
}
