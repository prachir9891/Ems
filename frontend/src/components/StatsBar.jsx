import {
  UsersIcon,
  CheckIcon,
  ClipListIcon,
  ZapIcon,
  InboxIcon,
  CalendarIcon,
} from './Icons.jsx';

const TONES = {
  brand: 'bg-brand-50 text-brand-600 ring-brand-100',
  emerald: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
  amber: 'bg-amber-50 text-amber-600 ring-amber-100',
  blue: 'bg-blue-50 text-blue-600 ring-blue-100',
  slate: 'bg-slate-100 text-slate-600 ring-slate-200',
};

function StatCard({ label, value, hint, Icon, tone }) {
  return (
    <div className="card card-hover p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="eyebrow">{label}</p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">{value}</p>
        </div>
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ring-1 ${TONES[tone]}`}>
          <Icon className="h-[18px] w-[18px]" />
        </span>
      </div>
      <p className="mt-3 text-xs text-slate-400">{hint}</p>
    </div>
  );
}

export default function StatsBar({ stats }) {
  const emp = stats?.employees || {};
  const task = stats?.tasks || {};

  const cards = [
    { label: 'Employees', value: emp.total ?? '—', hint: 'Total headcount', Icon: UsersIcon, tone: 'brand' },
    { label: 'Active now', value: emp.active ?? '—', hint: `${emp.onLeave ?? 0} currently on leave`, Icon: CheckIcon, tone: 'emerald' },
    { label: 'All tasks', value: task.total ?? '—', hint: 'Across the whole team', Icon: ClipListIcon, tone: 'slate' },
    { label: 'In progress', value: task.inProgress ?? '—', hint: 'Being worked on', Icon: ZapIcon, tone: 'blue' },
    { label: 'Pending', value: task.pending ?? '—', hint: 'Waiting to start', Icon: InboxIcon, tone: 'amber' },
    { label: 'Completed', value: task.completed ?? '—', hint: 'Done and delivered', Icon: CalendarIcon, tone: 'emerald' },
  ];

  return (
    <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
      {cards.map((card) => (
        <StatCard key={card.label} {...card} />
      ))}
    </div>
  );
}
