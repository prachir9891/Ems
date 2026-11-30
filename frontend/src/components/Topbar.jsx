import { MenuIcon, RefreshIcon, CalendarIcon } from './Icons.jsx';

export default function Topbar({ title, subtitle, onMenu, onRefresh, refreshing }) {
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl">
      <div className="flex items-center gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        <button
          type="button"
          className="icon-btn border border-slate-200 lg:hidden"
          onClick={onMenu}
          aria-label="Open menu"
        >
          <MenuIcon />
        </button>

        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-bold text-slate-900 sm:text-xl">{title}</h1>
          {subtitle && <p className="hidden truncate text-xs text-slate-500 sm:block">{subtitle}</p>}
        </div>

        <span className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-500 md:inline-flex">
          <CalendarIcon className="h-3.5 w-3.5" />
          {today}
        </span>

        <button type="button" onClick={onRefresh} disabled={refreshing} className="btn btn-ghost btn-tiny">
          <RefreshIcon className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>
    </header>
  );
}
