import { AlertTriangle, Calendar, Clock, Edit3, Trash2, User } from 'lucide-react';
import { Task, TaskStatus } from '../../types';
import { formatShortDate, getOverdueDays, isTaskOverdue } from '../../utils/dateUtils';
import { PriorityBadge } from '../common/PriorityBadge';
import { ProgressBar } from '../common/ProgressBar';
import { StatusBadge } from '../common/StatusBadge';

interface TaskCardGridProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onStatusChange: (task: Task, status: TaskStatus) => void;
  onLogWork?: (task: Task) => void;
}

export function TaskCardGrid({
  tasks,
  onEdit,
  onDelete,
  onStatusChange,
  onLogWork,
}: TaskCardGridProps) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {tasks.map((task) => {
        const overdue = isTaskOverdue(task);
        const overdueDays = overdue ? getOverdueDays(task.dueDate) : 0;

        return (
          <div
            key={task.id}
            className={`flex flex-col justify-between rounded-2xl border p-5 shadow-sm transition hover:shadow-md ${
              overdue
                ? 'border-rose-300 bg-rose-50/40 dark:border-rose-900/70 dark:bg-rose-950/20'
                : 'border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <PriorityBadge priority={task.priority} />
                <StatusBadge status={task.status} />
              </div>

              <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-white">
                {task.title}
              </h3>
              {task.description && (
                <p className="mt-1 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">
                  {task.description}
                </p>
              )}

              {overdue && (
                <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-rose-100 px-2.5 py-1 text-xs font-semibold text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Overdue by {overdueDays} {overdueDays === 1 ? 'day' : 'days'}
                </div>
              )}
            </div>

            <div className="mt-4 space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
              <ProgressBar value={task.progress} overdue={overdue} />

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <User className="h-3.5 w-3.5" />
                  {task.assignedTo}
                </span>
                <span
                  className={`inline-flex items-center gap-1 ${
                    overdue ? 'font-semibold text-rose-600 dark:text-rose-400' : ''
                  }`}
                >
                  <Calendar className="h-3.5 w-3.5" />
                  Due {formatShortDate(task.dueDate)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <select
                  aria-label={`Change status for ${task.title}`}
                  value={task.status}
                  onChange={(e) => onStatusChange(task, e.target.value as TaskStatus)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value="Not Started">Not Started</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>

                <div className="flex items-center gap-1">
                  {onLogWork && task.status !== 'Completed' && (
                    <button
                      type="button"
                      onClick={() => onLogWork(task)}
                      title="Log daily work"
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 dark:text-slate-400 dark:hover:bg-indigo-950/60"
                    >
                      <Clock className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onEdit(task)}
                    title="Edit task"
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(task)}
                    title="Delete task"
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/60"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
