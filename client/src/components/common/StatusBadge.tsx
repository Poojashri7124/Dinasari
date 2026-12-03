import { TaskStatus } from '../../types';

const STATUS_STYLES: Record<TaskStatus, string> = {
  'Not Started':
    'bg-slate-100 text-slate-700 ring-slate-300/60 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700',
  'In Progress':
    'bg-sky-50 text-sky-700 ring-sky-500/25 dark:bg-sky-950/70 dark:text-sky-300 dark:ring-sky-500/30',
  Completed:
    'bg-emerald-50 text-emerald-700 ring-emerald-500/25 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-500/30',
};

const DOT_COLORS: Record<TaskStatus, string> = {
  'Not Started': 'bg-slate-400',
  'In Progress': 'bg-sky-500',
  Completed: 'bg-emerald-500',
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${STATUS_STYLES[status]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${DOT_COLORS[status]}`} />
      {status}
    </span>
  );
}
