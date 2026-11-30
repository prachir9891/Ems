import { useEffect, useState } from 'react';
import Modal from './Modal.jsx';
import { DEPARTMENTS, EMPLOYEE_STATUSES } from '../constants.js';

const BLANK = { name: '', email: '', department: 'Engineering', role: '', status: 'active' };

function Label({ children }) {
  return <span className="mb-1.5 block text-xs font-semibold text-slate-600">{children}</span>;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function EmployeeForm({ open, employee, busy, onSubmit, onClose }) {
  const [form, setForm] = useState(BLANK);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setForm(
      employee
        ? {
            name: employee.name || '',
            email: employee.email || '',
            department: employee.department || 'Engineering',
            role: employee.role || '',
            status: employee.status || 'active',
          }
        : BLANK,
    );
  }, [open, employee]);

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Name is required.');
      return;
    }
    if (!EMAIL_RE.test(form.email.trim())) {
      setError('A valid email address is required.');
      return;
    }
    onSubmit({
      name: form.name.trim(),
      email: form.email.trim(),
      department: form.department,
      role: form.role.trim() || 'Employee',
      status: form.status,
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={employee ? 'Edit employee' : 'New employee'}
      subtitle={employee ? 'Update the employee details below' : 'Fill in the details to add a team member'}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="submit" form="employee-form" className="btn btn-primary" disabled={busy}>
            {busy ? 'Saving…' : employee ? 'Save changes' : 'Create employee'}
          </button>
        </>
      }
    >
      <form id="employee-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">{error}</p>
        )}

        <label className="block">
          <Label>Full name *</Label>
          <input
            className="input"
            value={form.name}
            onChange={update('name')}
            placeholder="e.g. Priya Nair"
            autoFocus
          />
        </label>

        <label className="block">
          <Label>Email *</Label>
          <input
            type="email"
            className="input"
            value={form.email}
            onChange={update('email')}
            placeholder="name@company.com"
          />
        </label>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <Label>Department</Label>
            <select className="input" value={form.department} onChange={update('department')}>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <Label>Status</Label>
            <select className="input" value={form.status} onChange={update('status')}>
              {EMPLOYEE_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block">
          <Label>Role</Label>
          <input
            className="input"
            value={form.role}
            onChange={update('role')}
            placeholder="e.g. Product Manager"
          />
        </label>
      </form>
    </Modal>
  );
}
