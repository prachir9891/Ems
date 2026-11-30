import {
  UsersIcon,
  PlusIcon,
  ArrowRightIcon,
  SparkleIcon,
} from './Icons.jsx';
import StatsBar from './StatsBar.jsx';
import EmployeeTable from './EmployeeTable.jsx';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function OverviewView({
  stats,
  employees,
  taskCounts,
  loading,
  onViewEmployees,
  onViewEmployee,
  onViewEmployeeTasks,
  onEdit,
  onDelete,
  onNewTask,
  onNewEmployee,
}) {
  return (
    <div className="space-y-6">
      {/* Greeting banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-600 to-indigo-800 px-6 py-7 text-white shadow-xl shadow-brand-600/20 sm:px-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-32 h-48 w-48 rounded-full bg-white/10 blur-3xl" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold ring-1 ring-white/20">
              <SparkleIcon className="h-3.5 w-3.5" />
              {greeting()}
            </span>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-[28px]">
              Your team at a glance
            </h2>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onNewTask}
              className="btn bg-white text-brand-700 shadow-lg shadow-brand-900/20 hover:bg-white/90"
            >
              <PlusIcon className="h-4 w-4" />
              New task
            </button>
            <button
              type="button"
              onClick={onNewEmployee}
              className="btn border border-white/25 bg-white/10 text-white hover:bg-white/20"
            >
              <PlusIcon className="h-4 w-4" />
              Add employee
            </button>
          </div>
        </div>
      </section>

      <StatsBar stats={stats} />

      <div className="grid grid-cols-1 gap-6">
        {/* Employee directory */}
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                <UsersIcon className="h-[18px] w-[18px]" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Employee directory</h3>
                <p className="text-xs text-slate-500">Every team member and their details</p>
              </div>
            </div>
            <button type="button" className="btn btn-ghost btn-tiny" onClick={onViewEmployees}>
              Manage
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </button>
          </div>

          {loading ? (
            <div className="grid place-items-center gap-2 py-16 text-slate-400">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-brand-500" />
              <p className="text-sm">Loading employees…</p>
            </div>
          ) : employees.length === 0 ? (
            <p className="px-5 py-14 text-center text-sm text-slate-500">
              No employees yet. Add your first team member to get started.
            </p>
          ) : (
            <EmployeeTable
              employees={employees}
              taskCounts={taskCounts}
              showJoined={false}
              onViewEmployee={onViewEmployee}
              onViewTasks={onViewEmployeeTasks}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          )}
        </section>
      </div>
    </div>
  );
}
