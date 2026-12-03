import { useMemo } from 'react';
import { Task, WorkLog } from '../types';
import { getDaysUntilDue, getTodayISO, isTaskOverdue } from '../utils/dateUtils';

export interface DailySeriesPoint {
  date: string;
  label: string;
  hours: number;
  logsCount: number;
}

export interface PeriodSummary {
  label: string;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  overdueTasks: number;
  completionRate: number;
  hoursLogged: number;
  averageProgress: number;
}

export function useWorkStats(tasks: Task[], workLogs: WorkLog[]) {
  return useMemo(() => {
    const todayISO = getTodayISO();
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'Completed').length;
    const inProgress = tasks.filter((t) => t.status === 'In Progress').length;
    const notStarted = tasks.filter((t) => t.status === 'Not Started').length;
    const pending = total - completed;
    const overdueList = tasks.filter((t) => isTaskOverdue(t));
    const overdue = overdueList.length;

    const completionPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    const overallProgress =
      total > 0
        ? Math.round(tasks.reduce((sum, t) => sum + (t.progress ?? 0), 0) / total)
        : 0;

    const upcomingDeadlines = [...tasks]
      .filter((t) => t.status !== 'Completed' && !isTaskOverdue(t) && getDaysUntilDue(t.dueDate) <= 7)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

    const priorityCounts = {
      High: tasks.filter((t) => t.priority === 'High').length,
      Medium: tasks.filter((t) => t.priority === 'Medium').length,
      Low: tasks.filter((t) => t.priority === 'Low').length,
    };

    // Last 7 days daily work tracking
    const dailySeries: DailySeriesPoint[] = [];
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date();
      d.setHours(12, 0, 0, 0);
      d.setDate(d.getDate() - offset);
      const iso = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { weekday: 'short' });
      const logsForDay = workLogs.filter((l) => l.date === iso);
      const hours = Number(
        logsForDay.reduce((sum, l) => sum + l.hoursSpent, 0).toFixed(2)
      );
      dailySeries.push({
        date: iso,
        label,
        hours,
        logsCount: logsForDay.length,
      });
    }

    const todayHours = Number(
      workLogs
        .filter((l) => l.date === todayISO)
        .reduce((sum, l) => sum + l.hoursSpent, 0)
        .toFixed(2)
    );

    const buildPeriodSummary = (daysBack: number, label: string): PeriodSummary => {
      const cutoff = new Date();
      cutoff.setHours(12, 0, 0, 0);
      cutoff.setDate(cutoff.getDate() - daysBack);
      const cutoffISO = cutoff.toISOString().slice(0, 10);

      const periodTasks = tasks.filter(
        (t) => t.dueDate >= cutoffISO || t.startDate >= cutoffISO || t.updatedAt.slice(0, 10) >= cutoffISO
      );
      const pTotal = periodTasks.length;
      const pCompleted = periodTasks.filter((t) => t.status === 'Completed').length;
      const pPending = pTotal - pCompleted;
      const pOverdue = periodTasks.filter((t) => isTaskOverdue(t)).length;
      const pHours = Number(
        workLogs
          .filter((l) => l.date >= cutoffISO)
          .reduce((sum, l) => sum + l.hoursSpent, 0)
          .toFixed(1)
      );
      const pAvgProgress =
        pTotal > 0
          ? Math.round(periodTasks.reduce((sum, t) => sum + t.progress, 0) / pTotal)
          : 0;

      return {
        label,
        totalTasks: pTotal,
        completedTasks: pCompleted,
        pendingTasks: pPending,
        overdueTasks: pOverdue,
        completionRate: pTotal > 0 ? Math.round((pCompleted / pTotal) * 100) : 0,
        hoursLogged: pHours,
        averageProgress: pAvgProgress,
      };
    };

    const weeklySummary = buildPeriodSummary(7, 'Weekly Summary (Last 7 Days)');
    const monthlySummary = buildPeriodSummary(30, 'Monthly Summary (Last 30 Days)');

    // Team member workload breakdown
    const memberMap = new Map<
      string,
      { name: string; total: number; completed: number; inProgress: number; overdue: number; avgProgress: number }
    >();
    tasks.forEach((t) => {
      const curr = memberMap.get(t.assignedTo) ?? {
        name: t.assignedTo,
        total: 0,
        completed: 0,
        inProgress: 0,
        overdue: 0,
        avgProgress: 0,
      };
      curr.total += 1;
      if (t.status === 'Completed') curr.completed += 1;
      if (t.status === 'In Progress') curr.inProgress += 1;
      if (isTaskOverdue(t)) curr.overdue += 1;
      curr.avgProgress += t.progress;
      memberMap.set(t.assignedTo, curr);
    });
    const teamBreakdown = Array.from(memberMap.values()).map((m) => ({
      ...m,
      avgProgress: m.total > 0 ? Math.round(m.avgProgress / m.total) : 0,
    }));

    return {
      total,
      completed,
      inProgress,
      notStarted,
      pending,
      overdue,
      overdueList,
      completionPercentage,
      overallProgress,
      upcomingDeadlines,
      priorityCounts,
      dailySeries,
      todayHours,
      weeklySummary,
      monthlySummary,
      teamBreakdown,
    };
  }, [tasks, workLogs]);
}
