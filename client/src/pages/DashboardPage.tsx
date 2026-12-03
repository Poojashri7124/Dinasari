import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Layers,
} from 'lucide-react';
import { Task, TaskStatus } from '../types';
import { useAppSelector } from '../store/hooks';
import { useWorkStats } from '../hooks/useWorkStats';
import { SummaryCard } from '../components/common/SummaryCard';
import { ProgressBar } from '../components/common/ProgressBar';
import { ProgressChart } from '../components/dashboard/ProgressChart';
import { WeeklyProgressChart } from '../components/dashboard/WeeklyProgressChart';
import { ActivityFeed } from '../components/dashboard/ActivityFeed';
import { UpcomingDeadlines } from '../components/dashboard/UpcomingDeadlines';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { PriorityBadge } from '../components/common/PriorityBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { formatShortDate, isTaskOverdue } from '../utils/dateUtils';

interface DashboardPageProps {
  onEditTask: (task: Task) => void;
  onLogWork: (task?: Task) => void;
  onRetry: () => void;
}

export function DashboardPage({ onEditTask, onLogWork, onRetry }: DashboardPageProps) {
  const { items: tasks, loading, error } = useAppSelector((s) => s.tasks);
  const activities = useAppSelector((s) => s.activities.items);
  const workLogs = useAppSelector((s) => s.workLogs.items);
  const dailyTargetHours = useAppSelector((s) => s.settings.data.dailyTargetHours);

  const [statusTab, setStatusTab] = useState<'All' | TaskStatus>('In Progress');
  const stats = useWorkStats(tasks, workLogs);

  if (loading && tasks.length === 0) {
    return <LoadingSkeleton rows={6} />;
  }

  const statusFiltered =
    statusTab === 'All' ? tasks : tasks.filter((t) => t.status === statusTab);

  return (
    <div className="space-y-6">
      {error && <ErrorBanner message={error} onRetry={onRetry} />}

      {/* Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Tasks"
          value={stats.total}
          subtitle={`${stats.overallProgress}% average task progress`}
          icon={<Layers className="h-5 w-5" />}
          accent="indigo"
        />
        <SummaryCard
          title="Completed Tasks"
          value={stats.completed}
          subtitle={`${stats.completionPercentage}% completion rate`}
          icon={<CheckCircle2 className="h-5 w-5" />}
          accent="emerald"
        />
        <SummaryCard
          title="Pending Tasks"
          value={stats.pending}
          subtitle={`${stats.inProgress} in progress · ${stats.notStarted} not started`}
          icon={<Clock className="h-5 w-5" />}
          accent="sky"
        />
        <SummaryCard
          title="Overdue Tasks"
          value={stats.overdue}
          subtitle={
            stats.overdue > 0
              ? 'Requires immediate attention'
              : 'No overdue tasks right now'
          }
          icon={<AlertTriangle className="h-5 w-5" />}
          accent={stats.overdue > 0 ? 'rose' : 'emerald'}
        />
      </section>

      {/* Overall Completion & Daily Work Bar */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Overall Completion Rate
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {stats.completed} of {stats.total} tasks completed
              </p>
            </div>
            <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
              {stats.completionPercentage}%
            </span>
          </div>
          <div className="mt-3">
            <ProgressBar value={stats.completionPercentage} showLabel={false} size="md" />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Today&apos;s Work Progress
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {stats.todayHours}h logged today against {dailyTargetHours}h daily target
              </p>
            </div>
            <button
              type="button"
              onClick={() => onLogWork()}
              className="rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:bg-indigo-950/70 dark:text-indigo-300 dark:hover:bg-indigo-900/70"
            >
              + Log Today&apos;s Work
            </button>
          </div>
          <div className="mt-3">
            <ProgressBar
              value={Math.min(100, Math.round((stats.todayHours / dailyTargetHours) * 100))}
              size="md"
            />
          </div>
        </div>
      </section>

      {/* Charts */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ProgressChart
          total={stats.total}
          completed={stats.completed}
          inProgress={stats.inProgress}
          notStarted={stats.notStarted}
          overdue={stats.overdue}
          completionPercentage={stats.completionPercentage}
        />
        <WeeklyProgressChart series={stats.dailySeries} targetHours={dailyTargetHours} />
      </section>

      {/* Tasks by Status Quick View */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Tasks by Status
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Quickly inspect active, pending, and finished work items
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(['All', 'Not Started', 'In Progress', 'Completed'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusTab(tab)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  statusTab === tab
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {tab}
              </button>
            ))}
            <Link
              to="/tasks"
              className="ml-1 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {statusFiltered.slice(0, 6).map((task) => {
            const overdue = isTaskOverdue(task);
            return (
              <div
                key={task.id}
                onClick={() => onEditTask(task)}
                className={`cursor-pointer rounded-xl border p-4 transition hover:shadow-sm ${
                  overdue
                    ? 'border-rose-200 bg-rose-50/50 dark:border-rose-900/70 dark:bg-rose-950/20'
                    : 'border-slate-200/80 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <PriorityBadge priority={task.priority} />
                  <StatusBadge status={task.status} />
                </div>
                <p className="mt-2.5 truncate text-sm font-semibold text-slate-900 dark:text-white">
                  {task.title}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {task.assignedTo} · Due {formatShortDate(task.dueDate)}
                </p>
                <div className="mt-3">
                  <ProgressBar value={task.progress} overdue={overdue} />
                </div>
              </div>
            );
          })}
          {statusFiltered.length === 0 && (
            <p className="col-span-full py-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No tasks in &ldquo;{statusTab}&rdquo; status.
            </p>
          )}
        </div>
      </section>

      {/* Deadlines & Recent Activities */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <UpcomingDeadlines
          overdueTasks={stats.overdueList}
          upcomingTasks={stats.upcomingDeadlines}
          onEditTask={onEditTask}
        />
        <ActivityFeed activities={activities} />
      </section>
    </div>
  );
}
