import { EditIcon, TrashIcon, ArrowRightIcon, ClipListIcon } from './Icons.jsx';
import {
  initials,
  avatarTone,
  formatDate,
  EMPLOYEE_STATUS_STYLES,
  EMPLOYEE_STATUS_LABELS,
} from '../utils/format.js';

/**
 * Employee directory table showing every employee detail.
 * Clicking a name opens the detail page when onViewEmployee is supplied.
 * Edit / delete actions render only when their handlers are supplied.
 */
export default function EmployeeTable({
  employees,
  taskCounts,
  busyId,
  showJoined = true,
  onViewEmployee,
  onViewTasks,
  onEdit,
  onDelete,
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] border-collapse text-left">
        <thead>
          <tr className="border-b border-slate-200/80 bg-slate-50/60 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <th className="px-5 py-3.5 font-semibold">Employee</th>
            <th className="hidden px-5 py-3.5 font-semibold sm:table-cell">Department</th>
            <th className="hidden px-5 py-3.5 font-semibold md:table-cell">Role</th>
            <th className="px-5 py-3.5 font-semibold">Status</th>
            <th className="px-5 py-3.5 text-center font-semibold">Tasks</th>
            {showJoined && (
              <th className="hidden px-5 py-3.5 font-semibold lg:table-cell">Joined</th>
            )}
            <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {employees.map((employee) => {
            const status = employee.status || 'active';
            const busy = busyId === employee.id;
            return (
              <tr key={employee.id} className="group transition hover:bg-slate-50/70">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${avatarTone(
                        employee.id,
                      )} text-xs font-bold text-white shadow-sm ring-2 ring-white`}
                    >
                      {initials(employee.name)}
                    </div>
                    <div className="min-w-0">
                      {onViewEmployee ? (
                        <button
                          type="button"
                          onClick={() => onViewEmployee(employee)}
                          className="block max-w-full truncate text-left text-sm font-semibold text-slate-800 transition hover:text-brand-600 hover:underline"
                        >
                          {employee.name}
                        </button>
                      ) : (
                        <p className="truncate text-sm font-semibold text-slate-800">{employee.name}</p>
                      )}
                      <p className="truncate text-xs text-slate-500">{employee.email}</p>
                    </div>
                  </div>
                </td>

                <td className="hidden px-5 py-3.5 sm:table-cell">
                  <span className="badge bg-slate-100 text-slate-600">
                    {employee.department || 'Unassigned'}
                  </span>
                </td>

                <td className="hidden px-5 py-3.5 md:table-cell">
                  <span className="text-sm text-slate-600">{employee.role || 'Employee'}</span>
                </td>

                <td className="px-5 py-3.5">
                  <span className={`badge ${EMPLOYEE_STATUS_STYLES[status]}`}>
                    {EMPLOYEE_STATUS_LABELS[status] || status}
                  </span>
                </td>

                <td className="px-5 py-3.5 text-center">
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                    <ClipListIcon className="h-3 w-3" />
                    {taskCounts?.[employee.id] || 0}
                  </span>
                </td>

                {showJoined && (
                  <td className="hidden px-5 py-3.5 lg:table-cell">
                    <span className="text-sm text-slate-500">{formatDate(employee.createdAt)}</span>
                  </td>
                )}

                <td className="px-5 py-3.5">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => onViewTasks(employee)}
                      className="btn btn-ghost btn-tiny"
                      disabled={busy}
                    >
                      View tasks
                      <ArrowRightIcon className="h-3.5 w-3.5" />
                    </button>
                    {onEdit && (
                      <button
                        type="button"
                        className="icon-btn h-8 w-8"
                        onClick={() => onEdit(employee)}
                        aria-label={`Edit ${employee.name}`}
                      >
                        <EditIcon className="h-4 w-4" />
                      </button>
                    )}
                    {onDelete && (
                      <button
                        type="button"
                        className="icon-btn h-8 w-8 hover:bg-rose-50 hover:text-rose-600"
                        onClick={() => onDelete(employee)}
                        aria-label={`Delete ${employee.name}`}
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
