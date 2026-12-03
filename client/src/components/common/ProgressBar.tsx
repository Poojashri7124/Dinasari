interface ProgressBarProps {
  value: number;
  overdue?: boolean;
  showLabel?: boolean;
  size?: 'sm' | 'md';
}

export function ProgressBar({
  value,
  overdue = false,
  showLabel = true,
  size = 'sm',
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const barColor =
    clamped >= 100
      ? 'bg-emerald-500'
      : overdue
      ? 'bg-rose-500'
      : clamped >= 50
      ? 'bg-indigo-500'
      : 'bg-sky-500';

  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800 ${
          size === 'sm' ? 'h-2' : 'h-2.5'
        }`}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {showLabel && (
        <span className="w-9 shrink-0 text-right text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">
          {clamped}%
        </span>
      )}
    </div>
  );
}
