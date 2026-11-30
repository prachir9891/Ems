import { PlusIcon, SearchIcon, UsersIcon } from './Icons.jsx';
import { DEPARTMENTS } from '../constants.js';
import EmployeeTable from './EmployeeTable.jsx';

export default function EmployeesView({
  employees,
  taskCounts,
  query,
  department,
  loading,
  busyId,
  onQueryChange,
  onDepartmentChange,
  onNew,
  onEdit,
  onDelete,
  onViewEmployee,
  onViewTasks,
}) {
  return (
    <div className="space-y-5">
      <div className="card p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative flex-1 sm:max-w-xs">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                placeholder="Search name, email or role…"
                className="input pl-9"
              />
            </div>

            <select
              value={department}
              onChange={(e) => onDepartmentChange(e.target.value)}
              className="input w-auto sm:min-w-[11rem]"
            >
              <option value="">All departments</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <button type="button" className="btn btn-primary" onClick={onNew}>
            <PlusIcon className="h-4 w-4" />
            New employee
          </button>
        </div>
      </div>

      <section className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600">
              <UsersIcon className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Team members</h3>
              <p className="text-xs text-slate-500">
                {employees.length} {employees.length === 1 ? 'person' : 'people'}
                {query || department ? ' match your filters' : ' on the team'}
              </p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid place-items-center gap-2 py-20 text-slate-400">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-brand-500" />
            <p className="text-sm">Loading employees…</p>
          </div>
        ) : employees.length === 0 ? (
          <div className="grid place-items-center gap-3 px-5 py-20 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-slate-400">
              <UsersIcon className="h-7 w-7" />
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-700">No employees found</p>
              <p className="mt-0.5 text-xs text-slate-500">
                Try a different search, or add a new team member.
              </p>
            </div>
            <button type="button" className="btn btn-primary btn-tiny" onClick={onNew}>
              <PlusIcon className="h-3.5 w-3.5" />
              New employee
            </button>
          </div>
        ) : (
          <EmployeeTable
            employees={employees}
            taskCounts={taskCounts}
            busyId={busyId}
            onViewEmployee={onViewEmployee}
            onViewTasks={onViewTasks}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        )}
      </section>
    </div>
  );
}
