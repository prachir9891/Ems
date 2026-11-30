'use strict';

/**
 * Vercel serverless entry point.
 *
 * Vercel deploys every file in /api as a Node function. This single function
 * exposes the whole Express API by re-exporting the app built in
 * backend/app.js (see ../vercel.json for the /api/* rewrite).
 *
 * Note: Vercel functions must NOT call app.listen() — they are invoked per
 * request, so we only export the Express app.
 */
module.exports = require('../backend/app');
