import { DailySeriesPoint } from '../../hooks/useWorkStats';

interface WeeklyProgressChartProps {
  series: DailySeriesPoint[];
  targetHours: number;
}

export function WeeklyProgressChart({ series, targetHours }: WeeklyProgressChartProps) {
  const maxHours = Math.max(targetHours, ...series.map((p) => p.hours), 4);
  const totalWeekHours = series.reduce((sum, p) => sum + p.hours, 0).toFixed(1);

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Daily Work Tracking
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Logged hours over the last 7 days (target {targetHours}h/day)
          </p>
        </div>
        <span className="rounded-xl bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-300">
          {totalWeekHours}h this week
        </span>
      </div>

      <div className="mt-6 flex h-44 items-end justify-between gap-2 sm:gap-3">
        {series.map((point) => {
          const heightPct = Math.max(4, Math.round((point.hours / maxHours) * 100));
          const metTarget = point.hours >= targetHours;
          return (
            <div key={point.date} className="flex flex-1 flex-col items-center gap-2">
              <span className="text-[11px] font-semibold tabular-nums text-slate-600 dark:text-slate-300">
                {point.hours > 0 ? `${point.hours}h` : '—'}
              </span>
              <div className="flex h-28 w-full items-end justify-center rounded-xl bg-slate-100/80 p-1 dark:bg-slate-800/60">
                <div
                  title={`${point.date}: ${point.hours}h (${point.logsCount} logs)`}
                  className={`w-full max-w-[32px] rounded-lg transition-all duration-300 ${
                    point.hours === 0
                      ? 'bg-slate-200 dark:bg-slate-700'
                      : metTarget
                      ? 'bg-emerald-500'
                      : 'bg-indigo-500'
                  }`}
                  style={{ height: `${point.hours === 0 ? 6 : heightPct}%` }}
                />
              </div>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {point.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
