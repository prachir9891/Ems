'use strict';

// Load environment variables (MONGODB_URI, etc.) from backend/.env for local runs.
require('dotenv').config();

/**
 * Traditional Node server for local development and self-hosting.
 *
 * The API lives in ./app.js (also used by the Vercel serverless entry at
 * ../api/index.js). Here we additionally serve the built React app from
 * frontend/dist and start listening on a port.
 */

const path = require('path');
const express = require('express');
const app = require('./app');

const PORT = process.env.PORT || 3000;

/* ------------------------------- Frontend ------------------------------- */

// The React (Vite) app is built to frontend/dist. Run `npm run build` inside
// frontend/ before relying on this in production.
const FRONTEND_DIR = path.join(__dirname, '..', 'frontend', 'dist');
app.use(express.static(FRONTEND_DIR));
app.get('/', (req, res) => res.sendFile(path.join(FRONTEND_DIR, 'index.html')));

/* --------------------------------- Start -------------------------------- */

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`EMS API + UI running at http://localhost:${PORT}`);
});
