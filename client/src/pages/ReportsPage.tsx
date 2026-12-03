import { useState } from 'react';
import { Calendar, CheckCircle2, Clock, TrendingUp } from 'lucide-react';
import { useAppSelector } from '../store/hooks';
import { PeriodSummary, useWorkStats } from '../hooks/useWorkStats';
import { SummaryCard } from '../components/common/SummaryCard';
import { ProgressBar } from '../components/common/ProgressBar';
import { ProgressChart } from '../components/dashboard/ProgressChart';
import { WeeklyProgressChart } from '../components/dashboard/WeeklyProgressChart';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { formatShortDate } from '../utils/dateUtils';

function PeriodSummaryCard({ summary }: { summary: PeriodSummary }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {summary.label}
          </h3>
        </div>
        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
          {summary.completionRate}% completed
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Tasks</p>
          <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
            {summary.totalTasks}
          </p>
        </div>
        <div className="rounded-xl bg-emerald-50/70 p-3 dark:bg-emerald-950/30">
          <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
            Completed
          </p>
          <p className="mt-1 text-xl font-bold text-emerald-700 dark:text-emerald-300">
            {summary.completedTasks}
          </p>
        </div>
        <div className="rounded-xl bg-sky-50/70 p-3 dark:bg-sky-950/30">
          <p className="text-[11px] font-medium text-sky-700 dark:text-sky-300">Pending</p>
          <p className="mt-1 text-xl font-bold text-sky-700 dark:text-sky-300">
            {summary.pendingTasks}
          </p>
        </div>
        <div className="rounded-xl bg-amber-50/70 p-3 dark:bg-amber-950/30">
          <p className="text-[11px] font-medium text-amber-700 dark:text-amber-300">
            Hours Logged
          </p>
          <p className="mt-1 text-xl font-bold text-amber-700 dark:text-amber-300">
            {summary.hoursLogged}h
          </p>
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-medium text-slate-600 dark:text-slate-300">
            Average Task Progress
          </span>
          <span className="font-semibold text-slate-900 dark:text-white">
            {summary.averageProgress}%
          </span>
        </div>
        <ProgressBar value={summary.averageProgress} showLabel={false} size="md" />
      </div>
    </div>
  );
}

export function ReportsPage({ onRetry }: { onRetry: () => void }) {
  const { items: tasks, loading, error } = useAppSelector((s) => s.tasks);
  const workLogs = useAppSelector((s) => s.workLogs.items);
  const dailyTargetHours = useAppSelector((s) => s.settings.data.dailyTargetHours);
  const [periodFocus, setPeriodFocus] = useState<'both' | 'weekly' | 'monthly'>('both');

  const stats = useWorkStats(tasks, workLogs);

  if (loading && tasks.length === 0) {
    return <LoadingSkeleton rows={6} />;
  }

  const totalHoursLogged = Number(
    workLogs.reduce((sum, l) => sum + l.hoursSpent, 0).toFixed(1)
  );

  return (
    <div className="space-y-6">
      {error && <ErrorBanner message={error} onRetry={onRetry} />}

      {/* High-level Report Metrics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Completed Tasks"
          value={stats.completed}
          subtitle={`${stats.completionPercentage}% of total workload`}
          icon={<CheckCircle2 className="h-5 w-5" />}
          accent="emerald"
        />
        <SummaryCard
          title="Pending Tasks"
          value={stats.pending}
          subtitle={`${stats.overdue} overdue · ${stats.inProgress} active`}
          icon={<Clock className="h-5 w-5" />}
          accent="amber"
        />
        <SummaryCard
          title="Overall Work Progress"
          value={`${stats.overallProgress}%`}
          subtitle="Mean completion across all tasks"
          icon={<TrendingUp className="h-5 w-5" />}
          accent="indigo"
        />
        <SummaryCard
          title="Total Hours Logged"
          value={`${totalHoursLogged}h`}
          subtitle={`${workLogs.length} daily work entries recorded`}
          icon={<Calendar className="h-5 w-5" />}
          accent="sky"
        />
      </section>

      {/* Weekly & Monthly Summaries */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Weekly &amp; Monthly Summaries
          </h2>
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
            {(['both', 'weekly', 'monthly'] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setPeriodFocus(opt)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold capitalize transition ${
                  periodFocus === opt
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        <div
          className={`grid grid-cols-1 gap-6 ${
            periodFocus === 'both' ? 'lg:grid-cols-2' : ''
          }`}
        >
          {(periodFocus === 'both' || periodFocus === 'weekly') && (
            <PeriodSummaryCard summary={stats.weeklySummary} />
          )}
          {(periodFocus === 'both' || periodFocus === 'monthly') && (
            <PeriodSummaryCard summary={stats.monthlySummary} />
          )}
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

      {/* Team Breakdown & Priority Distribution */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm lg:col-span-2 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Workload by Team Member
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Completed vs pending breakdown per assignee
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
              <thead>
                <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pr-4">Member</th>
                  <th className="px-3 py-2.5">Total</th>
                  <th className="px-3 py-2.5">Completed</th>
                  <th className="px-3 py-2.5">Overdue</th>
                  <th className="w-36 py-2.5 pl-3">Avg Progress</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {stats.teamBreakdown.map((member) => (
                  <tr key={member.name}>
                    <td className="py-3 pr-4 font-semibold text-slate-900 dark:text-white">
                      {member.name}
                    </td>
                    <td className="px-3 py-3 tabular-nums text-slate-600 dark:text-slate-300">
                      {member.total}
                    </td>
                    <td className="px-3 py-3 tabular-nums font-medium text-emerald-600 dark:text-emerald-400">
                      {member.completed}
                    </td>
                    <td className="px-3 py-3 tabular-nums font-medium text-rose-600 dark:text-rose-400">
                      {member.overdue}
                    </td>
                    <td className="py-3 pl-3">
                      <ProgressBar value={member.avgProgress} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Priority Breakdown
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Distribution of task urgency
          </p>
          <div className="mt-5 space-y-4">
            {(
              [
                { label: 'High Priority', count: stats.priorityCounts.High, color: 'bg-rose-500' },
                { label: 'Medium Priority', count: stats.priorityCounts.Medium, color: 'bg-amber-500' },
                { label: 'Low Priority', count: stats.priorityCounts.Low, color: 'bg-slate-400' },
              ] as const
            ).map((item) => {
              const pct = stats.total > 0 ? Math.round((item.count / stats.total) * 100) : 0;
              return (
                <div key={item.label}>
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-700 dark:text-slate-200">{item.label}</span>
                    <span className="text-slate-900 dark:text-white">
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div className={`h-full rounded-full ${item.color}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recent Work Logs */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Recent Daily Work Logs
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Logged hours and progress notes across the team
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
            <thead>
              <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-2.5 pr-4">Date</th>
                <th className="px-3 py-2.5">Person</th>
                <th className="px-3 py-2.5">Task</th>
                <th className="px-3 py-2.5">Hours</th>
                <th className="px-3 py-2.5">Progress</th>
                <th className="py-2.5 pl-3">Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {workLogs.slice(0, 10).map((log) => (
                <tr key={log.id}>
                  <td className="whitespace-nowrap py-3 pr-4 text-xs text-slate-500 dark:text-slate-400">
                    {formatShortDate(log.date)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 font-medium text-slate-800 dark:text-slate-200">
                    {log.person}
                  </td>
                  <td className="px-3 py-3 font-medium text-slate-900 dark:text-white">
                    {log.taskTitle}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 font-semibold text-indigo-600 dark:text-indigo-400">
                    {log.hoursSpent}h
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 font-semibold text-slate-700 dark:text-slate-200">
                    {log.progressAfter}%
                  </td>
                  <td className="py-3 pl-3 text-xs text-slate-500 dark:text-slate-400">
                    {log.note || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
