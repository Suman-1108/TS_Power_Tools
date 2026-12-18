'use strict';

const fs = require('node:fs');
const path = require('node:path');

const distEntry = path.join(__dirname, 'dist', 'src', 'server.js');
const srcEntry = path.join(__dirname, 'src', 'server.ts');

if (process.env.NODE_ENV === 'production' && fs.existsSync(distEntry)) {
  require(distEntry);
} else {
  try {
    require('tsx/cjs');
    require(srcEntry);
  } catch (err) {
    if (fs.existsSync(distEntry)) {
      require(distEntry);
    } else {
      console.error(
        '[Server] Failed to start T.S Power Tools Backend. Run "npm run build" or install dependencies first.',
        err
      );
      process.exit(1);
    }
  }
}
