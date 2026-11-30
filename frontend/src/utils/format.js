/** Formatting helpers shared across the EMS UI. */

export function buildQuery(params = {}) {
  const entries = Object.entries(params).filter(
    ([, v]) => v !== undefined && v !== null && v !== '',
  );
  if (!entries.length) return '';
  return (
    '?' +
    entries
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
      .join('&')
  );
}

export function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatDateTime(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Derived metadata for a task's due date.
 * tone: overdue | today | soon | muted
 */
export function dueMeta(dueDate, status) {
  if (!dueDate) return null;
  const date = new Date(dueDate);
  if (Number.isNaN(date.getTime())) return null;
  if (status === 'completed') return { tone: 'muted', label: formatDate(dueDate) };

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);
  const diff = Math.round((date - today) / 86400000);

  if (diff < 0) return { tone: 'overdue', label: `Overdue · ${formatDate(dueDate)}` };
  if (diff === 0) return { tone: 'today', label: 'Due today' };
  if (diff === 1) return { tone: 'soon', label: 'Due tomorrow' };
  if (diff <= 7) return { tone: 'soon', label: `Due in ${diff} days` };
  return { tone: 'muted', label: formatDate(dueDate) };
}

export function initials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

const AVATAR_TONES = [
  'from-brand-500 to-brand-700',
  'from-emerald-500 to-emerald-700',
  'from-amber-500 to-amber-600',
  'from-sky-500 to-sky-700',
  'from-rose-500 to-rose-700',
  'from-violet-500 to-violet-700',
];

/** Deterministic avatar gradient class derived from a stable id. */
export function avatarTone(id = '') {
  let sum = 0;
  for (let i = 0; i < id.length; i += 1) sum += id.charCodeAt(i);
  return AVATAR_TONES[sum % AVATAR_TONES.length];
}

export const TASK_STATUS_STYLES = {
  pending: 'bg-amber-50 text-amber-700',
  in_progress: 'bg-blue-50 text-blue-700',
  completed: 'bg-emerald-50 text-emerald-700',
};

export const TASK_STATUS_LABELS = {
  pending: 'Pending',
  in_progress: 'In Progress',
  completed: 'Completed',
};

export const EMPLOYEE_STATUS_STYLES = {
  active: 'bg-emerald-50 text-emerald-700',
  'on-leave': 'bg-amber-50 text-amber-700',
  inactive: 'bg-slate-100 text-slate-500',
};

export const EMPLOYEE_STATUS_LABELS = {
  active: 'Active',
  'on-leave': 'On Leave',
  inactive: 'Inactive',
};

export const PRIORITY_STYLES = {
  low: 'bg-slate-100 text-slate-600',
  medium: 'bg-indigo-50 text-indigo-700',
  high: 'bg-rose-50 text-rose-700',
};

export const DUE_STYLES = {
  overdue: 'text-rose-600',
  today: 'text-amber-600',
  soon: 'text-amber-600',
  muted: 'text-slate-400',
};
