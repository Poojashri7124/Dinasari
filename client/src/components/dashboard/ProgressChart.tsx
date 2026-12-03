interface ProgressChartProps {
  total: number;
  completed: number;
  inProgress: number;
  notStarted: number;
  overdue: number;
  completionPercentage: number;
}

export function ProgressChart({
  total,
  completed,
  inProgress,
  notStarted,
  overdue,
  completionPercentage,
}: ProgressChartProps) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  const completedRatio = total > 0 ? completed / total : 0;
  const inProgressRatio = total > 0 ? inProgress / total : 0;
  const notStartedRatio = total > 0 ? notStarted / total : 0;

  const completedLen = completedRatio * circumference;
  const inProgressLen = inProgressRatio * circumference;
  const notStartedLen = notStartedRatio * circumference;

  const segments = [
    {
      label: 'Completed',
      count: completed,
      color: 'text-emerald-500',
      stroke: '#10b981',
      bg: 'bg-emerald-500',
    },
    {
      label: 'In Progress',
      count: inProgress,
      color: 'text-indigo-500',
      stroke: '#6366f1',
      bg: 'bg-indigo-500',
    },
    {
      label: 'Not Started',
      count: notStarted,
      color: 'text-slate-400',
      stroke: '#94a3b8',
      bg: 'bg-slate-400',
    },
  ];

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Task Completion Overview
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Distribution across workflow statuses
          </p>
        </div>
        {overdue > 0 && (
          <span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-600 dark:bg-rose-950/70 dark:text-rose-300">
            {overdue} overdue
          </span>
        )}
      </div>

      <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
        <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
          <svg className="h-36 w-36 -rotate-90" viewBox="0 0 132 132">
            <circle
              cx="66"
              cy="66"
              r={radius}
              fill="transparent"
              stroke="currentColor"
              strokeWidth="14"
              className="text-slate-100 dark:text-slate-800"
            />
            {total > 0 && (
              <>
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="transparent"
                  stroke="#10b981"
                  strokeWidth="14"
                  strokeDasharray={`${completedLen} ${circumference}`}
                  strokeDashoffset={0}
                  strokeLinecap="butt"
                />
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="transparent"
                  stroke="#6366f1"
                  strokeWidth="14"
                  strokeDasharray={`${inProgressLen} ${circumference}`}
                  strokeDashoffset={-completedLen}
                  strokeLinecap="butt"
                />
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="transparent"
                  stroke="#94a3b8"
                  strokeWidth="14"
                  strokeDasharray={`${notStartedLen} ${circumference}`}
                  strokeDashoffset={-(completedLen + inProgressLen)}
                  strokeLinecap="butt"
                />
              </>
            )}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">
              {completionPercentage}%
            </span>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Completed
            </span>
          </div>
        </div>

        <div className="w-full flex-1 space-y-3">
          {segments.map((seg) => {
            const pct = total > 0 ? Math.round((seg.count / total) * 100) : 0;
            return (
              <div key={seg.label}>
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
                    <span className={`h-2.5 w-2.5 rounded-full ${seg.bg}`} />
                    {seg.label}
                  </span>
                  <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                    {seg.count} ({pct}%)
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full ${seg.bg}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
