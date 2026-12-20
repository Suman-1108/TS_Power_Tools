import type { Request, Response } from 'express';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/environment';
import { Admin } from '../models';
import { ApiError } from '../utils/ApiError';
import { sendSuccess } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { buildPublicUploadPath, deleteUploadedFile } from '../utils/fileCleanup';

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body as { email: string; password: string };
  const normalizedEmail = email.toLowerCase();

  let admin = await Admin.findOne({ email: normalizedEmail }).select(
    '+password'
  );

  // Bootstrap initial super_admin from environment variables only when database has zero admins
  if (
    !admin &&
    env.ADMIN_EMAIL &&
    env.ADMIN_PASSWORD.length >= 8 &&
    normalizedEmail === env.ADMIN_EMAIL &&
    password === env.ADMIN_PASSWORD &&
    (await Admin.countDocuments()) === 0
  ) {
    const created = await Admin.create({
      name: env.ADMIN_NAME,
      email: env.ADMIN_EMAIL,
      password: env.ADMIN_PASSWORD,
      role: 'super_admin',
      isActive: true,
    });
    admin = await Admin.findById(created._id).select('+password');
  }

  if (!admin) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (!admin.isActive) {
    throw new ApiError(403, 'Administrator account is inactive. Contact support.');
  }

  const passwordValid = await admin.comparePassword(password);
  if (!passwordValid) {
    throw new ApiError(401, 'Invalid email or password');
  }

  admin.lastLogin = new Date();
  await admin.save();

  const token = jwt.sign(
    {
      sub: String(admin._id),
      email: admin.email,
      role: admin.role,
    },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN } as SignOptions
  );

  return sendSuccess(res, 200, 'Login successful', {
    token,
    admin: admin.toJSON(),
  });
});

export const logout = asyncHandler(async (_req: Request, res: Response) => {
  return sendSuccess(res, 200, 'Logged out successfully', null);
});

export const getCurrentAdmin = asyncHandler(async (req: Request, res: Response) => {
  const admin = await Admin.findById(req.admin?.id);
  if (!admin) {
    throw new ApiError(404, 'Administrator not found');
  }
  return sendSuccess(res, 200, 'Admin profile retrieved successfully', admin.toJSON());
});

export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, phone } = req.body as {
    name: string;
    email: string;
    phone?: string;
  };

  const admin = await Admin.findById(req.admin?.id);
  if (!admin) {
    throw new ApiError(404, 'Administrator not found');
  }

  const normalizedEmail = email.toLowerCase();
  if (normalizedEmail !== admin.email) {
    const existing = await Admin.findOne({ email: normalizedEmail });
    if (existing) {
      throw new ApiError(409, 'Email address is already in use');
    }
  }

  admin.name = name;
  admin.email = normalizedEmail;
  if (phone !== undefined) admin.phone = phone;
  await admin.save();

  return sendSuccess(res, 200, 'Profile updated successfully', admin.toJSON());
});

export const updateAvatar = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    throw new ApiError(400, 'Please upload a valid avatar image');
  }

  const admin = await Admin.findById(req.admin?.id);
  if (!admin) {
    throw new ApiError(404, 'Administrator not found');
  }

  const previousAvatar = admin.avatarUrl;
  admin.avatarUrl = buildPublicUploadPath('avatars', req.file.filename);
  await admin.save();

  if (previousAvatar) {
    await deleteUploadedFile(previousAvatar);
  }

  return sendSuccess(res, 200, 'Avatar updated successfully', admin.toJSON());
});

export const changePassword = asyncHandler(async (req: Request, res: Response) => {
  const { currentPassword, newPassword } = req.body as {
    currentPassword: string;
    newPassword: string;
  };

  const admin = await Admin.findById(req.admin?.id).select('+password');
  if (!admin) {
    throw new ApiError(404, 'Administrator not found');
  }

  const isMatch = await admin.comparePassword(currentPassword);
  if (!isMatch) {
    throw new ApiError(400, 'Current password is incorrect');
  }

  admin.password = newPassword;
  await admin.save();

  return sendSuccess(res, 200, 'Password changed successfully', {
    message: 'Password changed successfully',
  });
});
