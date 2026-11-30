import { GridIcon, UsersIcon, ClipListIcon, XIcon, SparkleIcon } from './Icons.jsx';

const NAV = [
  { id: 'overview', label: 'Dashboard', Icon: GridIcon },
  { id: 'employees', label: 'Employees', Icon: UsersIcon, countKey: 'employees' },
  { id: 'tasks', label: 'Tasks', Icon: ClipListIcon, countKey: 'tasks' },
];

export default function Sidebar({ view, onChange, counts, open, onClose }) {
  const select = (id) => {
    onChange(id);
    onClose();
  };

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-gradient-to-b from-slate-900 to-slate-950 transition-transform duration-300 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="flex items-center gap-3 px-5 pb-5 pt-6">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 text-sm font-extrabold text-white shadow-lg shadow-brand-900/40">
            EMS
          </div>
          <div className="flex-1 leading-tight">
            <p className="text-sm font-bold text-white">Employee Manager</p>
            <p className="text-xs text-slate-400">Team workspace</p>
          </div>
          <button
            type="button"
            className="icon-btn text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
            onClick={onClose}
            aria-label="Close menu"
          >
            <XIcon />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-3">
          <p className="px-3 pb-2 pt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            Menu
          </p>
          {NAV.map(({ id, label, Icon, countKey }) => {
            const active = view === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => select(id)}
                className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  active ? 'bg-white/10 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-brand-400" />
                )}
                <span
                  className={`grid h-8 w-8 place-items-center rounded-lg transition ${
                    active
                      ? 'bg-brand-500 text-white shadow-md shadow-brand-900/40'
                      : 'bg-white/5 text-slate-400 group-hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="flex-1 text-left">{label}</span>
                {countKey && (
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                      active ? 'bg-white/15 text-white' : 'bg-white/5 text-slate-400'
                    }`}
                  >
                    {counts?.[countKey] ?? 0}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer card */}
        <div className="m-3 rounded-2xl border border-white/10 bg-white/5 p-4">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 text-white">
            <SparkleIcon className="h-4 w-4" />
          </span>
          <p className="mt-3 text-sm font-semibold text-white">Stay organised</p>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">
            Keep tasks assigned and up to date so nothing slips through the cracks.
          </p>
        </div>
      </aside>
    </>
  );
}
