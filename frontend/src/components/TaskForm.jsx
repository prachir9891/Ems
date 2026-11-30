import { useEffect, useState } from 'react';
import Modal from './Modal.jsx';
import { PRIORITIES, TASK_STATUSES } from '../constants.js';

const BLANK = {
  title: '',
  description: '',
  employeeId: '',
  priority: 'medium',
  status: 'pending',
  dueDate: '',
};

function Label({ children }) {
  return <span className="mb-1.5 block text-xs font-semibold text-slate-600">{children}</span>;
}

export default function TaskForm({ open, task, defaultEmployeeId = '', employees, busy, onSubmit, onClose }) {
  const [form, setForm] = useState(BLANK);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setForm(
      task
        ? {
            title: task.title || '',
            description: task.description || '',
            employeeId: task.employeeId || '',
            priority: task.priority || 'medium',
            status: task.status || 'pending',
            dueDate: task.dueDate ? String(task.dueDate).slice(0, 10) : '',
          }
        : { ...BLANK, employeeId: defaultEmployeeId || '' },
    );
  }, [open, task, defaultEmployeeId]);

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Title is required.');
      return;
    }
    onSubmit({
      title: form.title.trim(),
      description: form.description.trim(),
      employeeId: form.employeeId || null,
      priority: form.priority,
      status: form.status,
      dueDate: form.dueDate || null,
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={task ? 'Edit task' : 'New task'}
      subtitle={task ? 'Update the task details below' : 'Fill in the details to create a task'}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="submit" form="task-form" className="btn btn-primary" disabled={busy}>
            {busy ? 'Saving…' : task ? 'Save changes' : 'Create task'}
          </button>
        </>
      }
    >
      <form id="task-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">{error}</p>
        )}

        <label className="block">
          <Label>Title *</Label>
          <input
            className="input"
            value={form.title}
            onChange={update('title')}
            placeholder="e.g. Ship the Q4 report"
            autoFocus
          />
        </label>

        <label className="block">
          <Label>Description</Label>
          <textarea
            className="input min-h-[84px] resize-y"
            value={form.description}
            onChange={update('description')}
            placeholder="Add details, acceptance criteria, links…"
          />
        </label>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <Label>Assignee</Label>
            <select className="input" value={form.employeeId} onChange={update('employeeId')}>
              <option value="">Unassigned</option>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <Label>Due date</Label>
            <input type="date" className="input" value={form.dueDate} onChange={update('dueDate')} />
          </label>

          <label className="block">
            <Label>Priority</Label>
            <select className="input" value={form.priority} onChange={update('priority')}>
              {PRIORITIES.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <Label>Status</Label>
            <select className="input" value={form.status} onChange={update('status')}>
              {TASK_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </form>
    </Modal>
  );
}
