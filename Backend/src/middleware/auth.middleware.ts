import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/environment';
import { Admin, type AdminRole } from '../models';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';

interface JwtPayload {
  sub: string;
  email: string;
  role: AdminRole;
}

export const authenticateAdmin = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new ApiError(401, 'Authentication token is required');
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new ApiError(401, 'Authentication token is missing');
    }

    let decoded: JwtPayload;
    try {
      decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    } catch {
      throw new ApiError(401, 'Invalid or expired authentication token');
    }

    const admin = await Admin.findById(decoded.sub);
    if (!admin) {
      throw new ApiError(401, 'Administrator account no longer exists');
    }
    if (!admin.isActive) {
      throw new ApiError(403, 'Administrator account is deactivated');
    }

    req.admin = {
      id: String(admin._id),
      email: admin.email,
      name: admin.name,
      role: admin.role,
    };

    next();
  }
);

export function requireRole(...allowedRoles: AdminRole[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.admin) {
      return next(new ApiError(401, 'Authentication required'));
    }
    if (
      allowedRoles.length > 0 &&
      !allowedRoles.includes(req.admin.role)
    ) {
      return next(
        new ApiError(403, 'You do not have permission to perform this action')
      );
    }
    return next();
  };
}
