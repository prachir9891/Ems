'use strict';

const express = require('express');
const { employeesRepo, tasksRepo } = require('../store');
const { isNonEmptyString, methodNotAllowed } = require('../utils');

const router = express.Router();

/** Forward rejected promises to Express' error handler (Express 4 gotcha). */
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const PRIORITIES = ['low', 'medium', 'high'];
const STATUSES = ['pending', 'in_progress', 'completed'];

async function validateTask(body, { partial = false } = {}) {
  const errors = [];

  if (!partial || body.title !== undefined) {
    if (!isNonEmptyString(body.title)) {
      errors.push('`title` is required and must be a non-empty string.');
    }
  }
  if (body.employeeId !== undefined && body.employeeId !== null && body.employeeId !== '') {
    if (!(await employeesRepo.get(body.employeeId))) {
      errors.push('`employeeId` does not reference an existing employee.');
    }
  }
  if (body.priority !== undefined && !PRIORITIES.includes(body.priority)) {
    errors.push(`\`priority\` must be one of: ${PRIORITIES.join(', ')}.`);
  }
  if (body.status !== undefined && !STATUSES.includes(body.status)) {
    errors.push(`\`status\` must be one of: ${STATUSES.join(', ')}.`);
  }
  if (body.dueDate !== undefined && body.dueDate !== null && body.dueDate !== '') {
    if (Number.isNaN(Date.parse(body.dueDate))) {
      errors.push('`dueDate` must be a valid date string (e.g. 2026-12-31).');
    }
  }
  return errors;
}

/* ----------------------------- Collection ----------------------------- */

// GET /api/tasks -> list (supports ?employeeId= &status= &priority=)
router.get(
  '/',
  wrap(async (req, res) => {
    const { employeeId, status, priority } = req.query;
    const rows = await tasksRepo.list({ employeeId, status, priority });
    res.status(200).json({ count: rows.length, data: rows });
  }),
);

// POST /api/tasks -> create
router.post(
  '/',
  wrap(async (req, res) => {
    const errors = await validateTask(req.body || {});
    if (errors.length) return res.status(400).json({ error: 'Bad Request', details: errors });
    const created = await tasksRepo.create(req.body);
    res.status(201).location(`/api/tasks/${created.id}`).json({ data: created });
  }),
);

// DELETE /api/tasks?employeeId=...&status=... -> bulk delete (guard: needs a filter)
router.delete(
  '/',
  wrap(async (req, res) => {
    const { employeeId, status, priority } = req.query;
    if (!employeeId && !status && !priority) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Bulk delete requires at least one filter: employeeId, status or priority.',
      });
    }
    const removed = await tasksRepo.removeWhere({ employeeId, status, priority });
    res.status(200).json({ count: removed.length, data: removed, message: 'Tasks deleted.' });
  }),
);

router.all('/', methodNotAllowed(['GET', 'POST', 'DELETE', 'HEAD', 'OPTIONS']));

/* ------------------------------- Item -------------------------------- */

// GET /api/tasks/:id -> read one
router.get(
  '/:id',
  wrap(async (req, res) => {
    const task = await tasksRepo.get(req.params.id);
    if (!task) return res.status(404).json({ error: 'Not Found', message: 'Task not found.' });
    const employee = task.employeeId ? await employeesRepo.get(task.employeeId) : null;
    res.status(200).json({ data: { ...task, employee } });
  }),
);

// PUT /api/tasks/:id -> full replace
router.put(
  '/:id',
  wrap(async (req, res) => {
    if (!(await tasksRepo.get(req.params.id))) {
      return res.status(404).json({ error: 'Not Found', message: 'Task not found.' });
    }
    const errors = await validateTask(req.body || {});
    if (errors.length) return res.status(400).json({ error: 'Bad Request', details: errors });
    const replaced = await tasksRepo.replace(req.params.id, req.body);
    res.status(200).json({ data: replaced });
  }),
);

// PATCH /api/tasks/:id -> partial update (also used to toggle status)
router.patch(
  '/:id',
  wrap(async (req, res) => {
    if (!(await tasksRepo.get(req.params.id))) {
      return res.status(404).json({ error: 'Not Found', message: 'Task not found.' });
    }
    const errors = await validateTask(req.body || {}, { partial: true });
    if (errors.length) return res.status(400).json({ error: 'Bad Request', details: errors });
    const updated = await tasksRepo.update(req.params.id, req.body);
    res.status(200).json({ data: updated });
  }),
);

// DELETE /api/tasks/:id -> remove
router.delete(
  '/:id',
  wrap(async (req, res) => {
    const removed = await tasksRepo.remove(req.params.id);
    if (!removed) return res.status(404).json({ error: 'Not Found', message: 'Task not found.' });
    res.status(200).json({ data: removed, message: 'Task deleted.' });
  }),
);

router.all('/:id', methodNotAllowed(['GET', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS']));

module.exports = router;
