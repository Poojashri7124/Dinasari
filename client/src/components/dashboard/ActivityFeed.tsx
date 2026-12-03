import { CheckCircle2, Clock, Edit3, PlusCircle, Trash2 } from 'lucide-react';
import { Activity, ActivityAction } from '../../types';
import { formatRelativeTime } from '../../utils/dateUtils';

const ACTION_ICON: Record<ActivityAction, { icon: JSX.Element; style: string }> = {
  created: {
    icon: <PlusCircle className="h-4 w-4" />,
    style: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400',
  },
  updated: {
    icon: <Edit3 className="h-4 w-4" />,
    style: 'bg-sky-50 text-sky-600 dark:bg-sky-950 dark:text-sky-400',
  },
  status_changed: {
    icon: <CheckCircle2 className="h-4 w-4" />,
    style: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400',
  },
  progress_logged: {
    icon: <Clock className="h-4 w-4" />,
    style: 'bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400',
  },
  deleted: {
    icon: <Trash2 className="h-4 w-4" />,
    style: 'bg-rose-50 text-rose-600 dark:bg-rose-950 dark:text-rose-400',
  },
};

export function ActivityFeed({ activities }: { activities: Activity[] }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Recent Activities</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Latest task updates and daily work logs
          </p>
        </div>
      </div>

      {activities.length === 0 ? (
        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          No recent activities yet. Create or update a task to get started.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {activities.slice(0, 7).map((act) => {
            const meta = ACTION_ICON[act.action] ?? ACTION_ICON.updated;
            return (
              <li key={act.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                <div
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${meta.style}`}
                >
                  {meta.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {act.taskTitle}
                    </p>
                    <span className="shrink-0 text-[11px] text-slate-400">
                      {formatRelativeTime(act.createdAt)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {act.actor}
                    </span>{' '}
                    — {act.details}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
