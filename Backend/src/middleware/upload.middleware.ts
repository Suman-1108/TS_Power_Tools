import crypto from 'node:crypto';
import fs from 'node:fs';
import fsPromises from 'node:fs/promises';
import path from 'node:path';
import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { env } from '../config/environment';
import { ApiError } from '../utils/ApiError';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

function ensureUploadDirectory(subFolder: string): string {
  const targetDir = path.resolve(env.UPLOAD_ROOT, subFolder);
  if (!targetDir.startsWith(env.UPLOAD_ROOT)) {
    throw new ApiError(400, 'Invalid upload directory');
  }
  fs.mkdirSync(targetDir, { recursive: true });
  return targetDir;
}

/**
 * Verifies actual image file signature (magic bytes) to block spoofed executables.
 */
async function hasValidImageMagicBytes(filePath: string): Promise<boolean> {
  const handle = await fsPromises.open(filePath, 'r');
  try {
    const buffer = Buffer.alloc(12);
    const { bytesRead } = await handle.read(buffer, 0, 12, 0);
    if (bytesRead < 4) return false;

    // JPEG: FF D8 FF
    const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    // PNG: 89 50 4E 47 0D 0A 1A 0A
    const isPng =
      bytesRead >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a;
    // WEBP: RIFF....WEBP
    const isWebp =
      bytesRead >= 12 &&
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP';
    // GIF: GIF87a or GIF89a
    const gifHeader = bytesRead >= 6 ? buffer.subarray(0, 6).toString('ascii') : '';
    const isGif = gifHeader === 'GIF87a' || gifHeader === 'GIF89a';

    return isJpeg || isPng || isWebp || isGif;
  } finally {
    await handle.close();
  }
}

export function createImageUploader(subFolder: string) {
  const storage = multer.diskStorage({
    destination(_req, _file, cb) {
      try {
        const dir = ensureUploadDirectory(subFolder);
        cb(null, dir);
      } catch (err) {
        cb(err as Error, '');
      }
    },
    filename(_req, file, cb) {
      const ext = path.extname(file.originalname).toLowerCase();
      const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : '.jpg';
      cb(null, `${Date.now()}-${crypto.randomUUID()}${safeExt}`);
    },
  });

  return multer({
    storage,
    limits: {
      fileSize: MAX_FILE_SIZE_BYTES,
      files: 10,
    },
    fileFilter(_req, file, cb) {
      const ext = path.extname(file.originalname).toLowerCase();
      if (
        !ALLOWED_MIME_TYPES.has(file.mimetype.toLowerCase()) ||
        !ALLOWED_EXTENSIONS.has(ext)
      ) {
        return cb(
          new ApiError(
            400,
            'Invalid image format. Only JPG, JPEG, PNG, WEBP, and GIF files are allowed.'
          )
        );
      }
      cb(null, true);
    },
  });
}

export async function verifyUploadedImageSignatures(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const files: Express.Multer.File[] = [];
  if (req.file) files.push(req.file);
  if (Array.isArray(req.files)) {
    files.push(...req.files);
  } else if (req.files && typeof req.files === 'object') {
    Object.values(req.files).forEach((group) => {
      if (Array.isArray(group)) files.push(...group);
    });
  }

  if (files.length === 0) {
    next();
    return;
  }

  try {
    for (const file of files) {
      const valid = await hasValidImageMagicBytes(file.path);
      if (!valid) {
        await Promise.all(
          files.map((f) => fsPromises.unlink(f.path).catch(() => undefined))
        );
        next(
          new ApiError(
            400,
            'Uploaded file failed security verification (invalid image signature).'
          )
        );
        return;
      }
    }
    next();
  } catch (err) {
    next(err);
  }
}
