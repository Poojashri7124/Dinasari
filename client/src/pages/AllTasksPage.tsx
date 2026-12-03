import { useState } from 'react';
import { LayoutGrid, List } from 'lucide-react';
import { Task, TaskStatus } from '../types';
import { useAppSelector } from '../store/hooks';
import { useTaskFilters } from '../hooks/useTaskFilters';
import { TaskFilters } from '../components/tasks/TaskFilters';
import { TaskTable } from '../components/tasks/TaskTable';
import { TaskCardGrid } from '../components/tasks/TaskCardGrid';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';

interface AllTasksPageProps {
  onNewTask: () => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onStatusChange: (task: Task, status: TaskStatus) => void;
  onLogWork: (task: Task) => void;
  onRetry: () => void;
}

export function AllTasksPage({
  onNewTask,
  onEditTask,
  onDeleteTask,
  onStatusChange,
  onLogWork,
  onRetry,
}: AllTasksPageProps) {
  const { items: tasks, loading, error } = useAppSelector((s) => s.tasks);
  const defaultView = useAppSelector((s) => s.settings.data.defaultView);
  const [viewMode, setViewMode] = useState<'table' | 'grid'>(defaultView);

  const { filters, setFilters, filteredTasks, assignees, resetFilters } = useTaskFilters(tasks);

  if (loading && tasks.length === 0) {
    return <LoadingSkeleton rows={6} />;
  }

  return (
    <div className="space-y-5">
      {error && <ErrorBanner message={error} onRetry={onRetry} />}

      {/* Status quick pills & View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['All', 'Not Started', 'In Progress', 'Completed'] as const).map((status) => {
            const count =
              status === 'All'
                ? tasks.length
                : tasks.filter((t) => t.status === status).length;
            const active = filters.status === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setFilters({ ...filters, status })}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <span>{status}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setViewMode('table')}
            aria-label="Table view"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              viewMode === 'table'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
            }`}
          >
            <List className="h-4 w-4" />
            Table
          </button>
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            aria-label="Grid view"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              viewMode === 'grid'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
            }`}
          >
            <LayoutGrid className="h-4 w-4" />
            Cards
          </button>
        </div>
      </div>

      <TaskFilters
        filters={filters}
        onChange={setFilters}
        onReset={resetFilters}
        assignees={assignees}
        totalVisible={filteredTasks.length}
      />

      {filteredTasks.length === 0 ? (
        <EmptyState
          title={tasks.length === 0 ? 'No tasks yet' : 'No matching tasks found'}
          description={
            tasks.length === 0
              ? 'Get started by creating your first task and assigning a due date.'
              : 'Try adjusting your search query or clearing active filters.'
          }
          actionLabel={tasks.length === 0 ? 'Create Task' : 'Reset Filters'}
          onAction={tasks.length === 0 ? onNewTask : resetFilters}
        />
      ) : viewMode === 'table' ? (
        <TaskTable
          tasks={filteredTasks}
          onEdit={onEditTask}
          onDelete={onDeleteTask}
          onStatusChange={onStatusChange}
          onLogWork={onLogWork}
        />
      ) : (
        <TaskCardGrid
          tasks={filteredTasks}
          onEdit={onEditTask}
          onDelete={onDeleteTask}
          onStatusChange={onStatusChange}
          onLogWork={onLogWork}
        />
      )}
    </div>
  );
}
