import { useMemo } from 'react';
import { AlertTriangle, CheckCircle2, Clock, UserCheck } from 'lucide-react';
import { Task, TaskStatus } from '../types';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { saveSettings } from '../store/settingsSlice';
import { useTaskFilters } from '../hooks/useTaskFilters';
import { isTaskOverdue } from '../utils/dateUtils';
import { SummaryCard } from '../components/common/SummaryCard';
import { TaskFilters } from '../components/tasks/TaskFilters';
import { TaskTable } from '../components/tasks/TaskTable';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';

interface MyTasksPageProps {
  onNewTask: () => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onStatusChange: (task: Task, status: TaskStatus) => void;
  onLogWork: (task: Task) => void;
  onRetry: () => void;
}

export function MyTasksPage({
  onNewTask,
  onEditTask,
  onDeleteTask,
  onStatusChange,
  onLogWork,
  onRetry,
}: MyTasksPageProps) {
  const dispatch = useAppDispatch();
  const { items: tasks, loading, error } = useAppSelector((s) => s.tasks);
  const { currentUser, teamMembers } = useAppSelector((s) => s.settings.data);

  const myTasks = useMemo(
    () =>
      tasks.filter(
        (t) => t.assignedTo.toLowerCase() === currentUser.trim().toLowerCase()
      ),
    [tasks, currentUser]
  );

  const allPeople = useMemo(() => {
    const set = new Set<string>([currentUser, ...teamMembers]);
    tasks.forEach((t) => set.add(t.assignedTo));
    return Array.from(set).filter(Boolean).sort();
  }, [currentUser, teamMembers, tasks]);

  const { filters, setFilters, filteredTasks, assignees, resetFilters } =
    useTaskFilters(myTasks);

  if (loading && tasks.length === 0) {
    return <LoadingSkeleton rows={5} />;
  }

  const completed = myTasks.filter((t) => t.status === 'Completed').length;
  const inProgress = myTasks.filter((t) => t.status === 'In Progress').length;
  const overdue = myTasks.filter((t) => isTaskOverdue(t)).length;

  return (
    <div className="space-y-5">
      {error && <ErrorBanner message={error} onRetry={onRetry} />}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Active Profile
          </p>
          <p className="text-base font-bold text-slate-900 dark:text-white">
            Viewing tasks assigned to {currentUser}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label
            htmlFor="switch-my-profile"
            className="text-xs font-medium text-slate-500 dark:text-slate-400"
          >
            Switch Assignee:
          </label>
          <select
            id="switch-my-profile"
            value={currentUser}
            onChange={(e) => dispatch(saveSettings({ currentUser: e.target.value }))}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            {allPeople.map((person) => (
              <option key={person} value={person}>
                {person}
              </option>
            ))}
          </select>
        </div>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          title="My Total Tasks"
          value={myTasks.length}
          icon={<UserCheck className="h-5 w-5" />}
          accent="indigo"
        />
        <SummaryCard
          title="Completed"
          value={completed}
          icon={<CheckCircle2 className="h-5 w-5" />}
          accent="emerald"
        />
        <SummaryCard
          title="In Progress"
          value={inProgress}
          icon={<Clock className="h-5 w-5" />}
          accent="sky"
        />
        <SummaryCard
          title="Overdue"
          value={overdue}
          icon={<AlertTriangle className="h-5 w-5" />}
          accent={overdue > 0 ? 'rose' : 'emerald'}
        />
      </section>

      <TaskFilters
        filters={filters}
        onChange={setFilters}
        onReset={resetFilters}
        assignees={assignees}
        hideAssigneeFilter
        totalVisible={filteredTasks.length}
      />

      {filteredTasks.length === 0 ? (
        <EmptyState
          title={`No tasks assigned to ${currentUser}`}
          description="Create a new task for yourself or adjust your active filters."
          actionLabel={myTasks.length === 0 ? 'Create My Task' : 'Reset Filters'}
          onAction={myTasks.length === 0 ? onNewTask : resetFilters}
        />
      ) : (
        <TaskTable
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
