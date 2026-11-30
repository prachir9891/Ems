'use strict';

/**
 * MongoDB (Mongoose) data store for the Employee Management System.
 *
 * This module exposes the same `employeesRepo` / `tasksRepo` interface the
 * route handlers use, but backed by MongoDB Atlas so data persists across
 * requests (including on serverless platforms like Vercel).
 *
 * Configure the connection with the `MONGODB_URI` environment variable
 * (optionally `MONGODB_DB`, defaults to "ems").
 */

const mongoose = require('mongoose');

/* ------------------------------------------------------------------ */
/* Connection (cached for serverless reuse)                            */
/* ------------------------------------------------------------------ */

let connectionPromise = null;

async function connect() {
  if (mongoose.connection.readyState === 1) return mongoose.connection;

  if (!connectionPromise) {
    const raw = process.env.MONGODB_URI;
    if (!raw) throw new Error('MONGODB_URI environment variable is not set.');

    // Defensive: env vars pasted from dashboards often pick up wrapping quotes,
    // stray whitespace or a `<db_password>` placeholder. Normalise the value so
    // a copy-paste slip doesn't surface as a confusing "Invalid scheme" error.
    const uri = raw
      .trim()
      .replace(/^["']|["']$/g, '')
      .replace(/<db_password>/gi, '')
      .trim();

    if (!/^mongodb(\+srv)?:\/\//.test(uri)) {
      throw new Error(
        'MONGODB_URI is malformed: it must start with "mongodb://" or "mongodb+srv://". ' +
          'Check the value set in your environment variables (remove quotes/spaces/placeholders).',
      );
    }

    connectionPromise = mongoose
      .connect(uri, {
        dbName: process.env.MONGODB_DB || 'ems',
        serverSelectionTimeoutMS: 10000,
      })
      .then((conn) => conn)
      .catch((err) => {
        // Allow a fresh attempt on the next request instead of caching failure.
        connectionPromise = null;
        throw err;
      });
  }

  return connectionPromise;
}

/* ------------------------------------------------------------------ */
/* Schemas & models                                                    */
/* ------------------------------------------------------------------ */

const employeeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    department: { type: String, default: 'Unassigned' },
    role: { type: String, default: 'Employee' },
    status: { type: String, enum: ['active', 'on-leave', 'inactive'], default: 'active' },
  },
  { timestamps: true },
);

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    employeeId: { type: String, default: null },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    status: { type: String, enum: ['pending', 'in_progress', 'completed'], default: 'pending' },
    dueDate: { type: String, default: null },
  },
  { timestamps: true },
);

const Employee = mongoose.models.Employee || mongoose.model('Employee', employeeSchema);
const Task = mongoose.models.Task || mongoose.model('Task', taskSchema);

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

/** Shape a Mongo document as the plain object the API already returns (`id`, no `_id`/`__v`). */
function serialize(doc) {
  const obj = doc.toObject({ versionKey: false });
  obj.id = obj._id.toString();
  delete obj._id;
  return obj;
}

const isValidId = (id) => mongoose.isValidObjectId(id);

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/* ------------------------------------------------------------------ */
/* Employees                                                           */
/* ------------------------------------------------------------------ */

const employeesRepo = {
  async list({ department, status, q } = {}) {
    const filter = {};
    if (department) filter.department = new RegExp(`^${escapeRegex(department)}$`, 'i');
    if (status) filter.status = status;
    if (q) {
      const rx = new RegExp(escapeRegex(q), 'i');
      filter.$or = [{ name: rx }, { email: rx }, { role: rx }];
    }
    const docs = await Employee.find(filter).sort({ createdAt: 1 });
    return docs.map(serialize);
  },

  async get(id) {
    if (!isValidId(id)) return null;
    const doc = await Employee.findById(id);
    return doc ? serialize(doc) : null;
  },

  async findByEmail(email) {
    const doc = await Employee.findOne({ email: String(email).toLowerCase() });
    return doc ? serialize(doc) : null;
  },

  async create(payload) {
    const doc = await Employee.create({
      name: payload.name,
      email: payload.email,
      department: payload.department || 'Unassigned',
      role: payload.role || 'Employee',
      status: payload.status || 'active',
    });
    return serialize(doc);
  },

  /** Full replacement (PUT): missing optional fields fall back to defaults. */
  async replace(id, payload) {
    if (!isValidId(id)) return null;
    const doc = await Employee.findByIdAndUpdate(
      id,
      {
        name: payload.name,
        email: payload.email,
        department: payload.department || 'Unassigned',
        role: payload.role || 'Employee',
        status: payload.status || 'active',
      },
      { new: true, runValidators: true },
    );
    return doc ? serialize(doc) : null;
  },

  /** Partial merge (PATCH). */
  async update(id, patch) {
    if (!isValidId(id)) return null;
    const doc = await Employee.findByIdAndUpdate(
      id,
      { $set: patch },
      { new: true, runValidators: true },
    );
    return doc ? serialize(doc) : null;
  },

  async remove(id) {
    if (!isValidId(id)) return null;
    const doc = await Employee.findByIdAndDelete(id);
    if (!doc) return null;
    // Cascade: unassign tasks that belonged to the removed employee.
    await Task.updateMany({ employeeId: String(id) }, { $set: { employeeId: null } });
    return serialize(doc);
  },
};

/* ------------------------------------------------------------------ */
/* Tasks (the "todo" items)                                            */
/* ------------------------------------------------------------------ */

const tasksRepo = {
  async list({ employeeId: empId, status, priority } = {}) {
    const filter = {};
    if (empId !== undefined) filter.employeeId = empId || null;
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    const docs = await Task.find(filter).sort({ createdAt: 1 });
    return docs.map(serialize);
  },

  async get(id) {
    if (!isValidId(id)) return null;
    const doc = await Task.findById(id);
    return doc ? serialize(doc) : null;
  },

  async create(payload) {
    const doc = await Task.create({
      title: payload.title,
      description: payload.description || '',
      employeeId: payload.employeeId || null,
      priority: payload.priority || 'medium',
      status: payload.status || 'pending',
      dueDate: payload.dueDate || null,
    });
    return serialize(doc);
  },

  async replace(id, payload) {
    if (!isValidId(id)) return null;
    const doc = await Task.findByIdAndUpdate(
      id,
      {
        title: payload.title,
        description: payload.description || '',
        employeeId: payload.employeeId || null,
        priority: payload.priority || 'medium',
        status: payload.status || 'pending',
        dueDate: payload.dueDate || null,
      },
      { new: true, runValidators: true },
    );
    return doc ? serialize(doc) : null;
  },

  async update(id, patch) {
    if (!isValidId(id)) return null;
    const doc = await Task.findByIdAndUpdate(
      id,
      { $set: patch },
      { new: true, runValidators: true },
    );
    return doc ? serialize(doc) : null;
  },

  async remove(id) {
    if (!isValidId(id)) return null;
    const doc = await Task.findByIdAndDelete(id);
    return doc ? serialize(doc) : null;
  },

  /** Bulk delete by filter, e.g. all tasks for one employee / status / priority. */
  async removeWhere({ employeeId: empId, status, priority } = {}) {
    const filter = {};
    if (empId) filter.employeeId = empId;
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    const docs = await Task.find(filter);
    await Task.deleteMany(filter);
    return docs.map(serialize);
  },
};

module.exports = { connect, employeesRepo, tasksRepo };
