import dotenv from 'dotenv';
import os from 'node:os';
import path from 'node:path';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  MONGODB_URI: z
    .string()
    .trim()
    .default('mongodb://127.0.0.1:27017/ts_power_tools'),
  JWT_SECRET: z
    .string()
    .min(16, 'JWT_SECRET must be at least 16 characters long')
    .default('test_jwt_secret_key_for_ci_and_local_only'),
  JWT_EXPIRES_IN: z.string().default('1d'),
  FRONTEND_URL: z.string().default('http://localhost:5173'),
  UPLOAD_DIR: z.string().default('uploads'),
  STORAGE_PROVIDER: z.enum(['local', 'cloud']).default('local'),
  CDN_BASE_URL: z.string().optional().default(''),
  SMTP_HOST: z.string().optional().default(''),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: z
    .string()
    .optional()
    .transform((v) => v === 'true'),
  SMTP_USER: z.string().optional().default(''),
  SMTP_PASS: z.string().optional().default(''),
  SMTP_FROM: z.string().optional().default(''),
  ENQUIRY_NOTIFY_EMAIL: z
    .string()
    .optional()
    .default('tspowertools2023@gmail.com'),
  ADMIN_NAME: z.string().optional().default(''),
  ADMIN_EMAIL: z.string().optional().default(''),
  ADMIN_USERNAME: z.string().optional().default(''),
  ADMIN_PASSWORD: z.string().optional().default(''),
  SEED_ADMIN_NAME: z.string().optional().default(''),
  SEED_ADMIN_EMAIL: z.string().optional().default(''),
  SEED_ADMIN_PASSWORD: z.string().optional().default(''),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error(
    'Invalid environment variables:',
    parsed.error.flatten().fieldErrors
  );
  throw new Error('Environment validation failed');
}

const data = parsed.data;

const isVercel = process.env.VERCEL === '1';

if (
  data.NODE_ENV === 'production' &&
  !isVercel &&
  (!process.env.MONGODB_URI ||
    process.env.MONGODB_URI.includes('username:password') ||
    !process.env.JWT_SECRET ||
    process.env.JWT_SECRET.includes('replace_with_secure'))
) {
  throw new Error(
    'Production requires valid MONGODB_URI and JWT_SECRET environment variables'
  );
}

const vercelOrigins = [
  process.env.VERCEL_URL,
  process.env.VERCEL_BRANCH_URL,
  process.env.VERCEL_PROJECT_PRODUCTION_URL,
]
  .filter((host): host is string => Boolean(host))
  .map((host) => (host.startsWith('http') ? host : `https://${host}`));

const uploadRoot =
  isVercel && data.UPLOAD_DIR === 'uploads'
    ? path.join(os.tmpdir(), 'ts-power-tools-uploads')
    : path.resolve(process.cwd(), data.UPLOAD_DIR);

export const env = {
  ...data,
  ADMIN_NAME:
    data.ADMIN_NAME.trim() ||
    data.SEED_ADMIN_NAME.trim() ||
    'T.S Power Tools Administrator',
  ADMIN_EMAIL: (
    data.ADMIN_EMAIL.trim() ||
    data.ADMIN_USERNAME.trim() ||
    data.SEED_ADMIN_EMAIL.trim()
  ).toLowerCase(),
  ADMIN_PASSWORD: data.ADMIN_PASSWORD || data.SEED_ADMIN_PASSWORD || '',
  ALLOWED_ORIGINS: Array.from(
    new Set([
      ...data.FRONTEND_URL.split(',')
        .map((origin) => origin.trim())
        .filter(Boolean),
      ...vercelOrigins,
    ])
  ),
  UPLOAD_ROOT: uploadRoot,
};
