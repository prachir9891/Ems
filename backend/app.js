'use strict';

/**
 * The Express application (API only).
 *
 * This module builds and exports the app WITHOUT calling `app.listen`, so it
 * can be reused by:
 *   - backend/server.js  -> local / traditional Node server (adds static + listen)
 *   - api/index.js       -> Vercel serverless function
 */

const express = require('express');
const cors = require('cors');

const employeesRouter = require('./routes/employees');
const tasksRouter = require('./routes/tasks');
const { connect, employeesRepo, tasksRepo } = require('./store');

const app = express();

/* ------------------------------ Middleware ------------------------------ */

app.use(cors());
app.use(express.json());

// Lightweight request logger so you can watch every HTTP method hit the API.
app.use((req, res, next) => {
  const started = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - started;
    // eslint-disable-next-line no-console
    console.log(`${req.method.padEnd(7)} ${res.statusCode} ${req.originalUrl} (${ms}ms)`);
  });
  next();
});

// Ensure the MongoDB connection is established before handling API requests.
// The connection promise is cached, so this is a no-op after the first hit.
app.use('/api', (req, res, next) => {
  connect().then(() => next()).catch(next);
});

/* --------------------------------- API ---------------------------------- */

app.get('/api', (req, res) => {
  res.json({
    name: 'Employee Management System API',
    version: '1.0.0',
    resources: {
      employees: '/api/employees',
      tasks: '/api/tasks',
      stats: '/api/stats',
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'],
  });
});

app.get('/api/stats', async (req, res, next) => {
  try {
    const employees = await employeesRepo.list();
    const tasks = await tasksRepo.list();
    res.json({
      data: {
        employees: {
          total: employees.length,
          active: employees.filter((e) => e.status === 'active').length,
          onLeave: employees.filter((e) => e.status === 'on-leave').length,
          inactive: employees.filter((e) => e.status === 'inactive').length,
        },
        tasks: {
          total: tasks.length,
          pending: tasks.filter((t) => t.status === 'pending').length,
          inProgress: tasks.filter((t) => t.status === 'in_progress').length,
          completed: tasks.filter((t) => t.status === 'completed').length,
        },
      },
    });
  } catch (err) {
    next(err);
  }
});

app.use('/api/employees', employeesRouter);
app.use('/api/tasks', tasksRouter);

/* ------------------------------- Fallbacks ------------------------------ */

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Not Found', message: `No API route for ${req.method} ${req.originalUrl}` });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  // Malformed JSON bodies surface here.
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Bad Request', message: 'Request body must be valid JSON.' });
  }
  // eslint-disable-next-line no-console
  console.error(err);
  res.status(500).json({ error: 'Internal Server Error', message: err.message });
});

module.exports = app;
