'use strict';

const { createApp } = require('../Backend/dist/src/app.js');
const {
  ensureDatabaseConnection,
} = require('../Backend/dist/src/config/database.js');

const app = createApp();

function restoreRewrittenUrl(req) {
  if (!req.url) return;
  const parsed = new URL(req.url, 'http://localhost');
  const rewrittenPath = parsed.searchParams.get('__path');
  if (!rewrittenPath) return;

  parsed.searchParams.delete('__path');
  const qs = parsed.searchParams.toString();
  req.url = qs ? `${rewrittenPath}?${qs}` : rewrittenPath;
}

module.exports = async function handler(req, res) {
  restoreRewrittenUrl(req);

  if (
    !process.env.MONGODB_URI ||
    process.env.MONGODB_URI.includes('username:password')
  ) {
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        success: false,
        message:
          'Backend database is not configured. Add MONGODB_URI and JWT_SECRET in Vercel Project Settings -> Environment Variables.',
        errors: [],
      })
    );
    return;
  }

  try {
    await ensureDatabaseConnection();
    return app(req, res);
  } catch (error) {
    console.error('[Vercel API] Request failed:', error);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        success: false,
        message: 'Unable to connect to the database. Please try again shortly.',
        errors: [],
      })
    );
  }
};
