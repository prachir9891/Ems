'use strict';

const express = require('express');
const { employeesRepo, tasksRepo } = require('../store');
const { isNonEmptyString, isValidEmail, methodNotAllowed } = require('../utils');

const router = express.Router();

/** Forward rejected promises to Express' error handler (Express 4 gotcha). */
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/** Validates the body for POST / PUT (full resource). */
function validateFull(body) {
  const errors = [];
  if (!isNonEmptyString(body.name)) errors.push('`name` is required and must be a non-empty string.');
  if (!isNonEmptyString(body.email)) errors.push('`email` is required and must be a non-empty string.');
  else if (!isValidEmail(body.email)) errors.push('`email` must be a valid email address.');
  if (body.status && !['active', 'on-leave', 'inactive'].includes(body.status)) {
    errors.push('`status` must be one of: active, on-leave, inactive.');
  }
  return errors;
}

/** Validates a PATCH body (all fields optional, but validated when present). */
function validatePatch(body) {
  const errors = [];
  if (body.name !== undefined && !isNonEmptyString(body.name)) {
    errors.push('`name` must be a non-empty string.');
  }
  if (body.email !== undefined && !isValidEmail(body.email)) {
    errors.push('`email` must be a valid email address.');
  }
  if (body.status !== undefined && !['active', 'on-leave', 'inactive'].includes(body.status)) {
    errors.push('`status` must be one of: active, on-leave, inactive.');
  }
  return errors;
}

/* ----------------------------- Collection ----------------------------- */

// GET /api/employees  -> list (supports ?department= &status= &q=)
router.get(
  '/',
  wrap(async (req, res) => {
    const { department, status, q } = req.query;
    const rows = await employeesRepo.list({ department, status, q });
    res.status(200).json({ count: rows.length, data: rows });
  }),
);

// POST /api/employees -> create
router.post(
  '/',
  wrap(async (req, res) => {
    const errors = validateFull(req.body || {});
    if (errors.length) return res.status(400).json({ error: 'Bad Request', details: errors });
    if (await employeesRepo.findByEmail(req.body.email)) {
      return res.status(409).json({ error: 'Conflict', message: 'An employee with that email already exists.' });
    }
    const created = await employeesRepo.create(req.body);
    res.status(201).location(`/api/employees/${created.id}`).json({ data: created });
  }),
);

// Only GET / POST / HEAD / OPTIONS are allowed on the collection.
router.all('/', methodNotAllowed(['GET', 'POST', 'HEAD', 'OPTIONS']));

/* ------------------------------- Item -------------------------------- */

// GET /api/employees/:id -> read one
router.get(
  '/:id',
  wrap(async (req, res) => {
    const employee = await employeesRepo.get(req.params.id);
    if (!employee) return res.status(404).json({ error: 'Not Found', message: 'Employee not found.' });
    const taskCount = (await tasksRepo.list({ employeeId: employee.id })).length;
    res.status(200).json({ data: { ...employee, taskCount } });
  }),
);

// PUT /api/employees/:id -> full replace
router.put(
  '/:id',
  wrap(async (req, res) => {
    if (!(await employeesRepo.get(req.params.id))) {
      return res.status(404).json({ error: 'Not Found', message: 'Employee not found.' });
    }
    const errors = validateFull(req.body || {});
    if (errors.length) return res.status(400).json({ error: 'Bad Request', details: errors });
    const clash = await employeesRepo.findByEmail(req.body.email);
    if (clash && clash.id !== req.params.id) {
      return res.status(409).json({ error: 'Conflict', message: 'Email belongs to another employee.' });
    }
    const replaced = await employeesRepo.replace(req.params.id, req.body);
    res.status(200).json({ data: replaced });
  }),
);

// PATCH /api/employees/:id -> partial update
router.patch(
  '/:id',
  wrap(async (req, res) => {
    if (!(await employeesRepo.get(req.params.id))) {
      return res.status(404).json({ error: 'Not Found', message: 'Employee not found.' });
    }
    const errors = validatePatch(req.body || {});
    if (errors.length) return res.status(400).json({ error: 'Bad Request', details: errors });
    if (req.body.email) {
      const clash = await employeesRepo.findByEmail(req.body.email);
      if (clash && clash.id !== req.params.id) {
        return res.status(409).json({ error: 'Conflict', message: 'Email belongs to another employee.' });
      }
    }
    const updated = await employeesRepo.update(req.params.id, req.body);
    res.status(200).json({ data: updated });
  }),
);

// DELETE /api/employees/:id -> remove
router.delete(
  '/:id',
  wrap(async (req, res) => {
    const removed = await employeesRepo.remove(req.params.id);
    if (!removed) return res.status(404).json({ error: 'Not Found', message: 'Employee not found.' });
    res.status(200).json({ data: removed, message: 'Employee deleted.' });
  }),
);

router.all('/:id', methodNotAllowed(['GET', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS']));

module.exports = router;
