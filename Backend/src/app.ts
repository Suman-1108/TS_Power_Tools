import compression from 'compression';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/environment';
import {
  errorHandler,
  generalApiLimiter,
  notFoundHandler,
  sanitizeRequestInputs,
} from './middleware';
import apiRoutes from './routes';

const PROJECT_VERCEL_ORIGIN_RE =
  /^https:\/\/tspowertools(?:-[a-z0-9-]+)?\.vercel\.app$/i;
const LOCALHOST_ORIGIN_RE = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i;

export function createApp() {
  const app = express();

  // Trust Vercel / reverse-proxy headers for accurate client IP rate limiting
  app.set('trust proxy', 1);

  // Security headers (allow cross-origin media rendering for frontend origin)
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  // Strict CORS allowlist (permits configured origins, project Vercel previews, and same-host requests)
  app.use(
    cors((req, callback) => {
      const origin = req.headers.origin;
      const forwardedHost = req.headers['x-forwarded-host'];
      const requestHost =
        (Array.isArray(forwardedHost) ? forwardedHost[0] : forwardedHost) ||
        req.headers.host;
      const forwardedProto = req.headers['x-forwarded-proto'];
      const proto =
        (Array.isArray(forwardedProto)
          ? forwardedProto[0]
          : forwardedProto) || 'https';
      const sameHostOrigin =
        typeof requestHost === 'string' && requestHost
          ? `${proto}://${requestHost}`
          : null;
      const sameHttpsHostOrigin =
        typeof requestHost === 'string' && requestHost
          ? `https://${requestHost}`
          : null;

      const isAllowed =
        !origin ||
        origin === sameHostOrigin ||
        origin === sameHttpsHostOrigin ||
        env.ALLOWED_ORIGINS.includes(origin) ||
        PROJECT_VERCEL_ORIGIN_RE.test(origin) ||
        (env.NODE_ENV === 'development' && LOCALHOST_ORIGIN_RE.test(origin));

      if (isAllowed) {
        return callback(null, {
          origin: true,
          credentials: true,
          methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
          allowedHeaders: ['Content-Type', 'Authorization'],
        });
      }

      return callback(null, { origin: false });
    })
  );

  app.use(compression());

  if (env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
  }

  // Body size limits & NoSQL operator sanitization
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(sanitizeRequestInputs);

  // Global rate limiter for API routes
  app.use('/api', generalApiLimiter);

  // Static uploaded media files
  app.use('/uploads', express.static(env.UPLOAD_ROOT));

  // REST API v1
  app.use('/api/v1', apiRoutes);

  // 404 & centralized error handler
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
