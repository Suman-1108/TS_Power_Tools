import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/environment';

export function buildPublicUploadPath(subFolder: string, filename: string): string {
  if (env.STORAGE_PROVIDER === 'cloud' && env.CDN_BASE_URL) {
    const base = env.CDN_BASE_URL.replace(/\/+$/, '');
    return `${base}/${subFolder}/${filename}`;
  }
  return `/uploads/${subFolder}/${filename}`;
}

export async function deleteUploadedFile(fileUrl?: string | null): Promise<void> {
  if (!fileUrl || !fileUrl.startsWith('/uploads/')) return;
  const relative = fileUrl.replace(/^\/uploads\//, '');
  const fullPath = path.resolve(env.UPLOAD_ROOT, relative);

  // Guard against directory traversal outside UPLOAD_ROOT
  if (!fullPath.startsWith(env.UPLOAD_ROOT)) {
    return;
  }

  try {
    await fs.unlink(fullPath);
  } catch {
    // File may already be deleted or moved
  }
}

export async function deleteUploadedFiles(
  fileUrls: Array<string | undefined | null>
): Promise<void> {
  await Promise.all(fileUrls.map((url) => deleteUploadedFile(url)));
}
