import { useMemo } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Task, TaskStatus } from '../types';
import { useAppSelector } from '../store/hooks';
import { useTaskFilters } from '../hooks/useTaskFilters';
import { TaskFilters } from '../components/tasks/TaskFilters';
import { TaskTable } from '../components/tasks/TaskTable';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';

interface CompletedTasksPageProps {
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onStatusChange: (task: Task, status: TaskStatus) => void;
  onRetry: () => void;
}

export function CompletedTasksPage({
  onEditTask,
  onDeleteTask,
  onStatusChange,
  onRetry,
}: CompletedTasksPageProps) {
  const { items: tasks, loading, error } = useAppSelector((s) => s.tasks);

  const completedTasks = useMemo(
    () => tasks.filter((t) => t.status === 'Completed'),
    [tasks]
  );

  const { filters, setFilters, filteredTasks, assignees, resetFilters } =
    useTaskFilters(completedTasks, { sortField: 'dueDate', sortDirection: 'desc' });

  if (loading && tasks.length === 0) {
    return <LoadingSkeleton rows={5} />;
  }

  return (
    <div className="space-y-5">
      {error && <ErrorBanner message={error} onRetry={onRetry} />}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200/80 bg-emerald-50/70 px-5 py-4 dark:border-emerald-900/60 dark:bg-emerald-950/25">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-white">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-bold text-slate-900 dark:text-white">
              {completedTasks.length} Completed{' '}
              {completedTasks.length === 1 ? 'Task' : 'Tasks'}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              You can reopen any task by changing its status dropdown if additional work is needed.
            </p>
          </div>
        </div>
      </div>

      <TaskFilters
        filters={filters}
        onChange={setFilters}
        onReset={resetFilters}
        assignees={assignees}
        hideStatusFilter
        totalVisible={filteredTasks.length}
      />

      {filteredTasks.length === 0 ? (
        <EmptyState
          title="No completed tasks match"
          description={
            completedTasks.length === 0
              ? 'Mark any task as Completed to see it archived here.'
              : 'Clear your filters to view all completed tasks.'
          }
          actionLabel={completedTasks.length > 0 ? 'Reset Filters' : undefined}
          onAction={completedTasks.length > 0 ? resetFilters : undefined}
          icon={<CheckCircle2 className="h-6 w-6 text-emerald-500" />}
        />
      ) : (
        <TaskTable
          tasks={filteredTasks}
          onEdit={onEditTask}
          onDelete={onDeleteTask}
          onStatusChange={onStatusChange}
        />
      )}
    </div>
  );
}
