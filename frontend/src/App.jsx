import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from './api/client.js';
import { buildQuery } from './utils/format.js';
import { useToasts } from './hooks/useToasts.js';

import Sidebar from './components/Sidebar.jsx';
import Topbar from './components/Topbar.jsx';
import OverviewView from './components/OverviewView.jsx';
import EmployeesView from './components/EmployeesView.jsx';
import EmployeeDetailView from './components/EmployeeDetailView.jsx';
import TasksView from './components/TasksView.jsx';
import TaskForm from './components/TaskForm.jsx';
import EmployeeForm from './components/EmployeeForm.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';
import Toasts from './components/Toasts.jsx';

const EMPTY_TASK_FILTERS = { employeeId: '', status: '', priority: '' };

const VIEW_META = {
  overview: { title: 'Dashboard', subtitle: 'A snapshot of your team, tasks and progress.' },
  employees: { title: 'Employees', subtitle: 'Manage your team members and their details.' },
  tasks: { title: 'Tasks', subtitle: 'Track and organise work across the team.' },
};

export default function App() {
  const { toasts, push, dismiss } = useToasts();

  /* ------------------------------- State ------------------------------- */
  const [view, setView] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [detailEmployeeId, setDetailEmployeeId] = useState(null);

  const [roster, setRoster] = useState([]);
  const [employeeRows, setEmployeeRows] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [allTasks, setAllTasks] = useState([]);
  const [stats, setStats] = useState(null);

  const [empQuery, setEmpQuery] = useState('');
  const [empDept, setEmpDept] = useState('');
  const [taskFilters, setTaskFilters] = useState(EMPTY_TASK_FILTERS);

  const [booting, setBooting] = useState(true);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [employeesLoading, setEmployeesLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyRowId, setBusyRowId] = useState(null);

  const [taskModal, setTaskModal] = useState({ open: false, task: null, employeeId: '' });
  const [employeeModal, setEmployeeModal] = useState({ open: false, employee: null });
  const [confirm, setConfirm] = useState({ open: false, kind: null, target: null, busy: false });

  /* ------------------------------ Helpers ------------------------------ */
  const guard = useCallback(
    async (fn, { silentError = false } = {}) => {
      try {
        return await fn();
      } catch (err) {
        if (!silentError) push(err.message || 'Something went wrong', 'error');
        return null;
      }
    },
    [push],
  );

  /* ------------------------------- Loaders ----------------------------- */
  const loadRoster = useCallback(async () => {
    const res = await api.get('/employees');
    setRoster(res.data);
    return res.data;
  }, []);

  const loadEmployeeRows = useCallback(async ({ q, department } = {}) => {
    setEmployeesLoading(true);
    try {
      const res = await api.get(`/employees${buildQuery({ q, department })}`);
      setEmployeeRows(res.data);
      return res.data;
    } finally {
      setEmployeesLoading(false);
    }
  }, []);

  const loadTasks = useCallback(async (params = {}) => {
    setTasksLoading(true);
    try {
      const res = await api.get(`/tasks${buildQuery(params)}`);
      setTasks(res.data);
      return res.data;
    } finally {
      setTasksLoading(false);
    }
  }, []);

  const loadAllTasks = useCallback(async () => {
    const res = await api.get('/tasks');
    setAllTasks(res.data);
    return res.data;
  }, []);

  const loadStats = useCallback(async () => {
    const res = await api.get('/stats');
    setStats(res.data);
    return res.data;
  }, []);

  const refreshAll = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([
      guard(loadRoster, { silentError: true }),
      guard(loadAllTasks, { silentError: true }),
      guard(loadStats, { silentError: true }),
      guard(() => loadTasks(taskFilters), { silentError: true }),
      guard(() => loadEmployeeRows({ q: empQuery, department: empDept }), { silentError: true }),
    ]);
    setRefreshing(false);
    push('Dashboard refreshed', 'success');
  }, [
    guard,
    loadRoster,
    loadAllTasks,
    loadStats,
    loadTasks,
    loadEmployeeRows,
    taskFilters,
    empQuery,
    empDept,
    push,
  ]);

  /* ------------------------------- Effects ----------------------------- */
  useEffect(() => {
    let active = true;
    (async () => {
      await Promise.all([
        guard(loadRoster, { silentError: true }),
        guard(loadAllTasks, { silentError: true }),
        guard(loadStats, { silentError: true }),
      ]);
      if (active) setBooting(false);
    })();
    return () => {
      active = false;
    };
  }, [guard, loadRoster, loadAllTasks, loadStats]);

  // Debounced employee search / department filter.
  useEffect(() => {
    const timer = setTimeout(() => {
      guard(() => loadEmployeeRows({ q: empQuery, department: empDept }), { silentError: true });
    }, 250);
    return () => clearTimeout(timer);
  }, [empQuery, empDept, loadEmployeeRows, guard]);

  // Task filters.
  useEffect(() => {
    guard(() => loadTasks(taskFilters), { silentError: true });
  }, [taskFilters, loadTasks, guard]);

  /* ------------------------------ Derived ------------------------------ */
  const taskCounts = useMemo(() => {
    const map = {};
    allTasks.forEach((t) => {
      if (t.employeeId) map[t.employeeId] = (map[t.employeeId] || 0) + 1;
    });
    return map;
  }, [allTasks]);

  const counts = useMemo(
    () => ({ employees: roster.length, tasks: allTasks.length }),
    [roster.length, allTasks.length],
  );

  /* ----------------------------- Mutations ----------------------------- */
  const reloadAfterTaskChange = useCallback(
    () =>
      Promise.all([
        guard(() => loadTasks(taskFilters), { silentError: true }),
        guard(loadAllTasks, { silentError: true }),
        guard(loadStats, { silentError: true }),
      ]),
    [guard, loadTasks, taskFilters, loadAllTasks, loadStats],
  );

  const reloadAfterEmployeeChange = useCallback(
    () =>
      Promise.all([
        guard(loadRoster, { silentError: true }),
        guard(() => loadEmployeeRows({ q: empQuery, department: empDept }), { silentError: true }),
        guard(loadStats, { silentError: true }),
        guard(loadAllTasks, { silentError: true }),
        guard(() => loadTasks(taskFilters), { silentError: true }),
      ]),
    [
      guard,
      loadRoster,
      loadEmployeeRows,
      loadStats,
      loadAllTasks,
      loadTasks,
      empQuery,
      empDept,
      taskFilters,
    ],
  );

  const saveTask = async (payload) => {
    const editing = taskModal.task;
    setSaving(true);
    const result = await guard(() =>
      editing ? api.put(`/tasks/${editing.id}`, payload) : api.post('/tasks', payload),
    );
    setSaving(false);
    if (!result) return;
    push(editing ? 'Task updated' : 'Task created', 'success');
    setTaskModal({ open: false, task: null, employeeId: '' });
    await reloadAfterTaskChange();
  };

  const toggleTask = async (task) => {
    const next = task.status === 'completed' ? 'pending' : 'completed';
    setBusyRowId(task.id);
    const result = await guard(() => api.patch(`/tasks/${task.id}`, { status: next }));
    setBusyRowId(null);
    if (!result) return;
    push(next === 'completed' ? 'Task marked complete' : 'Task reopened', 'success');
    await reloadAfterTaskChange();
  };

  const clearCompleted = async () => {
    const result = await guard(() => api.delete('/tasks?status=completed'));
    if (!result) return;
    push(`Cleared ${result.count ?? 0} completed task${result.count === 1 ? '' : 's'}`, 'success');
    await reloadAfterTaskChange();
  };

  const saveEmployee = async (payload) => {
    const editing = employeeModal.employee;
    setSaving(true);
    const result = await guard(() =>
      editing ? api.put(`/employees/${editing.id}`, payload) : api.post('/employees', payload),
    );
    setSaving(false);
    if (!result) return;
    push(editing ? 'Employee updated' : 'Employee created', 'success');
    setEmployeeModal({ open: false, employee: null });
    await reloadAfterEmployeeChange();
  };

  const confirmDelete = async () => {
    const { kind, target } = confirm;
    if (!target) return;
    setConfirm((c) => ({ ...c, busy: true }));
    const path = kind === 'task' ? `/tasks/${target.id}` : `/employees/${target.id}`;
    const result = await guard(() => api.delete(path));
    setConfirm({ open: false, kind: null, target: null, busy: false });
    if (!result) return;
    push(kind === 'task' ? 'Task deleted' : 'Employee deleted', 'success');
    if (kind === 'employee' && target.id === detailEmployeeId) setDetailEmployeeId(null);
    if (kind === 'task') await reloadAfterTaskChange();
    else await reloadAfterEmployeeChange();
  };

  const viewEmployeeTasks = (employee) => {
    setDetailEmployeeId(null);
    setTaskFilters({ ...EMPTY_TASK_FILTERS, employeeId: employee.id });
    setView('tasks');
    push(`Showing tasks assigned to ${employee.name}`, 'info');
  };

  const openEmployeeDetail = (employee) => setDetailEmployeeId(employee.id);
  const closeEmployeeDetail = () => setDetailEmployeeId(null);

  const changeView = (id) => {
    setDetailEmployeeId(null);
    setView(id);
  };

  const openNewTask = () => setTaskModal({ open: true, task: null, employeeId: '' });
  const openNewTaskForEmployee = (employee) =>
    setTaskModal({ open: true, task: null, employeeId: employee.id });
  const openNewEmployee = () => setEmployeeModal({ open: true, employee: null });

  /* ------------------------------- Render ------------------------------ */
  const selectedEmployee = detailEmployeeId
    ? roster.find((e) => e.id === detailEmployeeId) || null
    : null;

  const detailTasks = useMemo(
    () => (detailEmployeeId ? allTasks.filter((t) => t.employeeId === detailEmployeeId) : []),
    [allTasks, detailEmployeeId],
  );

  const meta = selectedEmployee
    ? { title: selectedEmployee.name, subtitle: 'Employee profile and assigned tasks.' }
    : VIEW_META[view];

  return (
    <div className="min-h-screen">
      <Sidebar
        view={view}
        onChange={changeView}
        counts={counts}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="lg:pl-72">
        <Topbar
          title={meta.title}
          subtitle={meta.subtitle}
          refreshing={refreshing}
          onRefresh={refreshAll}
          onMenu={() => setSidebarOpen(true)}
        />

        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {selectedEmployee ? (
            <EmployeeDetailView
              employee={selectedEmployee}
              tasks={detailTasks}
              loading={booting}
              busyId={busyRowId}
              onBack={closeEmployeeDetail}
              onEdit={(employee) => setEmployeeModal({ open: true, employee })}
              onDelete={(employee) =>
                setConfirm({ open: true, kind: 'employee', target: employee, busy: false })
              }
              onToggleTask={toggleTask}
              onEditTask={(task) => setTaskModal({ open: true, task, employeeId: '' })}
              onDeleteTask={(task) =>
                setConfirm({ open: true, kind: 'task', target: task, busy: false })
              }
              onAssignTask={openNewTaskForEmployee}
            />
          ) : (
            <>
              {view === 'overview' && (
                <OverviewView
                  stats={stats}
                  employees={roster}
                  taskCounts={taskCounts}
                  loading={booting}
                  onViewEmployees={() => changeView('employees')}
                  onViewEmployee={openEmployeeDetail}
                  onViewEmployeeTasks={viewEmployeeTasks}
                  onEdit={(employee) => setEmployeeModal({ open: true, employee })}
                  onDelete={(employee) =>
                    setConfirm({ open: true, kind: 'employee', target: employee, busy: false })
                  }
                  onNewTask={openNewTask}
                  onNewEmployee={openNewEmployee}
                />
              )}

              {view === 'employees' && (
                <EmployeesView
                  employees={employeeRows}
                  taskCounts={taskCounts}
                  query={empQuery}
                  department={empDept}
                  loading={employeesLoading}
                  busyId={busyRowId}
                  onQueryChange={setEmpQuery}
                  onDepartmentChange={setEmpDept}
                  onNew={openNewEmployee}
                  onEdit={(employee) => setEmployeeModal({ open: true, employee })}
                  onDelete={(employee) =>
                    setConfirm({ open: true, kind: 'employee', target: employee, busy: false })
                  }
                  onViewEmployee={openEmployeeDetail}
                  onViewTasks={viewEmployeeTasks}
                />
              )}

              {view === 'tasks' && (
                <TasksView
                  tasks={tasks}
                  employees={roster}
                  filters={taskFilters}
                  loading={tasksLoading}
                  busyId={busyRowId}
                  onFilterChange={setTaskFilters}
                  onNew={openNewTask}
                  onToggle={toggleTask}
                  onEdit={(task) => setTaskModal({ open: true, task, employeeId: '' })}
                  onDelete={(task) =>
                    setConfirm({ open: true, kind: 'task', target: task, busy: false })
                  }
                  onClearCompleted={clearCompleted}
                />
              )}
            </>
          )}
        </main>
      </div>

      <TaskForm
        open={taskModal.open}
        task={taskModal.task}
        defaultEmployeeId={taskModal.employeeId}
        employees={roster}
        busy={saving}
        onSubmit={saveTask}
        onClose={() => setTaskModal({ open: false, task: null, employeeId: '' })}
      />

      <EmployeeForm
        open={employeeModal.open}
        employee={employeeModal.employee}
        busy={saving}
        onSubmit={saveEmployee}
        onClose={() => setEmployeeModal({ open: false, employee: null })}
      />

      <ConfirmDialog
        open={confirm.open}
        busy={confirm.busy}
        title={confirm.kind === 'employee' ? 'Delete employee?' : 'Delete task?'}
        message={
          confirm.kind === 'employee'
            ? `This permanently removes ${confirm.target?.name}. Their tasks will be unassigned, not deleted.`
            : `This permanently removes "${confirm.target?.title}".`
        }
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setConfirm({ open: false, kind: null, target: null, busy: false })}
      />

      <Toasts toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
