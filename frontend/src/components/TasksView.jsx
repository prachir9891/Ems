import { PlusIcon, EraserIcon, InboxIcon, ClipListIcon } from './Icons.jsx';
import { TASK_STATUSES, PRIORITIES } from '../constants.js';
import TaskItem from './TaskItem.jsx';

function Select({ value, onChange, children, className = '' }) {
  return (
    <select value={value} onChange={onChange} className={`input ${className}`}>
      {children}
    </select>
  );
}

export default function TasksView({
  tasks,
  employees,
  filters,
  loading,
  busyId,
  onFilterChange,
  onNew,
  onToggle,
  onEdit,
  onDelete,
  onClearCompleted,
}) {
  const employeeById = Object.fromEntries(employees.map((e) => [e.id, e]));
  const completedCount = tasks.filter((t) => t.status === 'completed').length;
  const hasFilters = Boolean(filters.employeeId || filters.status || filters.priority);

  const setFilter = (key) => (e) => onFilterChange({ ...filters, [key]: e.target.value });

  return (
    <div className="space-y-5">
      <div className="card p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={filters.employeeId}
              onChange={setFilter('employeeId')}
              className="w-auto min-w-[10rem]"
            >
              <option value="">All employees</option>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </Select>

            <Select value={filters.status} onChange={setFilter('status')} className="w-auto min-w-[9rem]">
              <option value="">All statuses</option>
              {TASK_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </Select>

            <Select
              value={filters.priority}
              onChange={setFilter('priority')}
              className="w-auto min-w-[9rem]"
            >
              <option value="">All priorities</option>
              {PRIORITIES.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </Select>

            {hasFilters && (
              <button
                type="button"
                className="btn btn-ghost btn-tiny"
                onClick={() => onFilterChange({ employeeId: '', status: '', priority: '' })}
              >
                Reset
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              className="btn btn-ghost btn-tiny"
              onClick={onClearCompleted}
              disabled={completedCount === 0}
            >
              <EraserIcon className="h-3.5 w-3.5" />
              Clear completed ({completedCount})
            </button>
            <button type="button" className="btn btn-primary" onClick={onNew}>
              <PlusIcon className="h-4 w-4" />
              New task
            </button>
          </div>
        </div>
      </div>

      <section className="card p-4">
        <div className="mb-3 flex items-center gap-3 px-1">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600">
            <ClipListIcon className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Tasks</h3>
            <p className="text-xs text-slate-500">
              {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
              {hasFilters ? ' match your filters' : ''}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="grid place-items-center gap-2 py-16 text-slate-400">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-brand-500" />
            <p className="text-sm">Loading tasks…</p>
          </div>
        ) : tasks.length === 0 ? (
          <div className="grid place-items-center gap-3 py-16 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-slate-400">
              <InboxIcon className="h-7 w-7" />
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-700">No tasks found</p>
              <p className="mt-0.5 text-xs text-slate-500">
                Adjust the filters, or create a new task to get started.
              </p>
            </div>
            <button type="button" className="btn btn-primary btn-tiny" onClick={onNew}>
              <PlusIcon className="h-3.5 w-3.5" />
              New task
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                employee={task.employeeId ? employeeById[task.employeeId] : null}
                busy={busyId === task.id}
                onToggle={onToggle}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
