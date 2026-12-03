import { TaskPriority } from '../../types';

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  High: 'bg-rose-50 text-rose-700 ring-rose-500/25 dark:bg-rose-950/70 dark:text-rose-300 dark:ring-rose-500/30',
  Medium:
    'bg-amber-50 text-amber-700 ring-amber-500/25 dark:bg-amber-950/70 dark:text-amber-300 dark:ring-amber-500/30',
  Low: 'bg-slate-100 text-slate-700 ring-slate-300/60 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700',
};

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${PRIORITY_STYLES[priority]}`}
    >
      {priority}
    </span>
  );
}
