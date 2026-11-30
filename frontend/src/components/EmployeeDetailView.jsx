import {
  UsersIcon,
  ClipListIcon,
  MailIcon,
  BriefcaseIcon,
  BuildingIcon,
  CalendarIcon,
  ArrowRightIcon,
  EditIcon,
  TrashIcon,
  PlusIcon,
  InboxIcon,
} from './Icons.jsx';
import TaskItem from './TaskItem.jsx';
import {
  initials,
  avatarTone,
  formatDate,
  EMPLOYEE_STATUS_STYLES,
  EMPLOYEE_STATUS_LABELS,
} from '../utils/format.js';

function DetailRow({ Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-3">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white text-slate-500 ring-1 ring-slate-200">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{label}</p>
        <p className="truncate text-sm font-semibold text-slate-800">{value}</p>
      </div>
    </div>
  );
}

export default function EmployeeDetailView({
  employee,
  tasks,
  loading,
  busyId,
  onBack,
  onEdit,
  onDelete,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onAssignTask,
}) {
  if (!employee) return null;

  const status = employee.status || 'active';
  const completed = tasks.filter((t) => t.status === 'completed').length;

  return (
    <div className="space-y-6">
      <button type="button" className="btn btn-ghost btn-tiny" onClick={onBack}>
        <ArrowRightIcon className="h-3.5 w-3.5 rotate-180" />
        Back to directory
      </button>

      {/* Profile header */}
      <section className="card overflow-hidden">
        <div className="relative h-24 bg-gradient-to-br from-brand-600 via-brand-600 to-indigo-800">
          <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        </div>
        <div className="px-6 pb-6">
          <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <div
                className={`grid h-20 w-20 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${avatarTone(
                  employee.id,
                )} text-xl font-bold text-white shadow-lg ring-4 ring-white`}
              >
                {initials(employee.name)}
              </div>
              <div className="pb-1">
                <h2 className="text-xl font-extrabold tracking-tight text-slate-900">{employee.name}</h2>
                <p className="text-sm text-slate-500">{employee.role || 'Employee'}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn btn-ghost btn-tiny" onClick={() => onEdit(employee)}>
                <EditIcon className="h-3.5 w-3.5" />
                Edit
              </button>
              <button type="button" className="btn btn-danger btn-tiny" onClick={() => onDelete(employee)}>
                <TrashIcon className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className={`badge ${EMPLOYEE_STATUS_STYLES[status]}`}>
              {EMPLOYEE_STATUS_LABELS[status] || status}
            </span>
            <span className="badge bg-slate-100 text-slate-600">
              {employee.department || 'Unassigned'}
            </span>
            <span className="chip">
              <ClipListIcon className="h-3 w-3" />
              {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
            </span>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Details */}
        <section className="card p-5 lg:col-span-1">
          <h3 className="text-sm font-bold text-slate-900">Employee details</h3>
          <div className="mt-4 space-y-3">
            <DetailRow Icon={MailIcon} label="Email" value={employee.email || '—'} />
            <DetailRow Icon={BriefcaseIcon} label="Role" value={employee.role || 'Employee'} />
            <DetailRow
              Icon={BuildingIcon}
              label="Department"
              value={employee.department || 'Unassigned'}
            />
            <DetailRow Icon={CalendarIcon} label="Joined" value={formatDate(employee.createdAt)} />
          </div>
        </section>

        {/* Assigned tasks */}
        <section className="card overflow-hidden lg:col-span-2">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                <ClipListIcon className="h-[18px] w-[18px]" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Assigned tasks</h3>
                <p className="text-xs text-slate-500">
                  {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'} · {completed} completed
                </p>
              </div>
            </div>
            <button type="button" className="btn btn-primary btn-tiny" onClick={() => onAssignTask(employee)}>
              <PlusIcon className="h-3.5 w-3.5" />
              New task
            </button>
          </div>

          {loading ? (
            <div className="grid place-items-center gap-2 py-16 text-slate-400">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-brand-500" />
              <p className="text-sm">Loading tasks…</p>
            </div>
          ) : tasks.length === 0 ? (
            <div className="grid place-items-center gap-3 px-5 py-16 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-slate-400">
                <InboxIcon className="h-7 w-7" />
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-700">No tasks assigned yet</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Create a task to assign some work to {employee.name.split(' ')[0]}.
                </p>
              </div>
              <button type="button" className="btn btn-primary btn-tiny" onClick={() => onAssignTask(employee)}>
                <PlusIcon className="h-3.5 w-3.5" />
                New task
              </button>
            </div>
          ) : (
            <div className="space-y-2.5 p-4">
              {tasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  employee={employee}
                  busy={busyId === task.id}
                  onToggle={onToggleTask}
                  onEdit={onEditTask}
                  onDelete={onDeleteTask}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
