import { AlertTriangle, CalendarClock, CheckCircle2 } from 'lucide-react';
import { Task } from '../../types';
import {
  formatShortDate,
  getDaysUntilDue,
  getOverdueDays,
} from '../../utils/dateUtils';
import { PriorityBadge } from '../common/PriorityBadge';
import { ProgressBar } from '../common/ProgressBar';

interface UpcomingDeadlinesProps {
  overdueTasks: Task[];
  upcomingTasks: Task[];
  onEditTask: (task: Task) => void;
}

export function UpcomingDeadlines({
  overdueTasks,
  upcomingTasks,
  onEditTask,
}: UpcomingDeadlinesProps) {
  const combined = [...overdueTasks.map((t) => ({ task: t, overdue: true })), ...upcomingTasks.map((t) => ({ task: t, overdue: false }))];

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Deadlines &amp; Overdue Alerts
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Overdue items and tasks due in the next 7 days
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
          {combined.length}
        </span>
      </div>

      {combined.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-xl bg-emerald-50/60 p-6 text-center dark:bg-emerald-950/20">
          <CheckCircle2 className="h-7 w-7 text-emerald-500" />
          <p className="mt-2 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
            All caught up!
          </p>
          <p className="text-xs text-emerald-700/80 dark:text-emerald-400/80">
            No overdue tasks or urgent deadlines in the next 7 days.
          </p>
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {combined.slice(0, 6).map(({ task, overdue }) => {
            const daysUntil = getDaysUntilDue(task.dueDate);
            const overdueDays = getOverdueDays(task.dueDate);
            return (
              <li
                key={task.id}
                onClick={() => onEditTask(task)}
                className={`cursor-pointer rounded-xl border p-3.5 transition hover:shadow-sm ${
                  overdue
                    ? 'border-rose-200 bg-rose-50/60 hover:bg-rose-50 dark:border-rose-900/70 dark:bg-rose-950/25'
                    : 'border-slate-200/80 bg-slate-50/50 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {task.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      Assigned to {task.assignedTo}
                    </p>
                  </div>
                  <PriorityBadge priority={task.priority} />
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-3">
                  <div className="flex-1">
                    <ProgressBar value={task.progress} overdue={overdue} />
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 text-xs font-semibold ${
                      overdue
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {overdue ? (
                      <>
                        <AlertTriangle className="h-3.5 w-3.5" />
                        {overdueDays}d overdue
                      </>
                    ) : (
                      <>
                        <CalendarClock className="h-3.5 w-3.5" />
                        {daysUntil === 0
                          ? 'Due today'
                          : `Due ${formatShortDate(task.dueDate)}`}
                      </>
                    )}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
