import dotenv from 'dotenv';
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

if (
  data.NODE_ENV === 'production' &&
  (!process.env.MONGODB_URI ||
    process.env.MONGODB_URI.includes('username:password') ||
    !process.env.JWT_SECRET ||
    process.env.JWT_SECRET.includes('replace_with_secure'))
) {
  throw new Error(
    'Production requires valid MONGODB_URI and JWT_SECRET environment variables'
  );
}

export const env = {
  ...data,
  ALLOWED_ORIGINS: data.FRONTEND_URL.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  UPLOAD_ROOT: path.resolve(process.cwd(), data.UPLOAD_DIR),
};
