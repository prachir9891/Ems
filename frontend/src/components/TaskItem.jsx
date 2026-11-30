import { CheckIcon, EditIcon, TrashIcon, UsersIcon, CalendarIcon, FlagIcon } from './Icons.jsx';
import {
  dueMeta,
  TASK_STATUS_STYLES,
  TASK_STATUS_LABELS,
  PRIORITY_STYLES,
  DUE_STYLES,
} from '../utils/format.js';

export default function TaskItem({ task, employee, busy, onToggle, onEdit, onDelete }) {
  const done = task.status === 'completed';
  const due = dueMeta(task.dueDate, task.status);

  return (
    <div className="group flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-card animate-fade-up">
      <button
        type="button"
        onClick={() => onToggle(task)}
        disabled={busy}
        aria-label={done ? 'Mark as pending' : 'Mark as completed'}
        className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border transition ${
          done
            ? 'border-emerald-500 bg-emerald-500 text-white'
            : 'border-slate-300 text-transparent hover:border-brand-400'
        } ${busy ? 'opacity-60' : ''}`}
      >
        <CheckIcon className="h-3.5 w-3.5" />
      </button>

      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-2">
          <p
            className={`flex-1 truncate text-sm font-semibold ${
              done ? 'text-slate-400 line-through' : 'text-slate-800'
            }`}
            title={task.title}
          >
            {task.title}
          </p>
          <span className={`badge ${TASK_STATUS_STYLES[task.status]}`}>
            {TASK_STATUS_LABELS[task.status]}
          </span>
        </div>

        {task.description && (
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
            {task.description}
          </p>
        )}

        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="chip">
            <UsersIcon className="h-3 w-3" />
            {employee ? employee.name : 'Unassigned'}
          </span>
          <span className={`badge ${PRIORITY_STYLES[task.priority]}`}>
            <FlagIcon className="h-3 w-3" />
            {task.priority}
          </span>
          {due && (
            <span className={`chip ${DUE_STYLES[due.tone]}`}>
              <CalendarIcon className="h-3 w-3" />
              {due.label}
            </span>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-0.5 sm:opacity-0 sm:transition sm:group-hover:opacity-100 sm:focus-within:opacity-100">
        <button type="button" className="icon-btn" onClick={() => onEdit(task)} aria-label="Edit task">
          <EditIcon />
        </button>
        <button
          type="button"
          className="icon-btn hover:bg-rose-50 hover:text-rose-600"
          onClick={() => onDelete(task)}
          aria-label="Delete task"
        >
          <TrashIcon />
        </button>
      </div>
    </div>
  );
}
