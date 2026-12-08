export function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

interface ProgressBarProps {
  label: string;
  value: number;
  statusText?: string;
  threshold?: number;
}

export function ProgressBar({
  label,
  value,
  statusText,
  threshold,
}: Readonly<ProgressBarProps>) {
  const pct = clampPercent(value);
  const met = threshold === undefined ? true : pct >= threshold;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="text-ink">{label}</span>
        <span className="font-semibold text-ink">
          {statusText ?? `${pct}%`}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        className="relative h-2 w-full rounded-full bg-divider"
      >
        <div
          className={`h-full rounded-full ${met ? "bg-ink" : "bg-faint"}`}
          style={{ width: `${pct}%` }}
        />
        {threshold !== undefined ? (
          <div
            aria-hidden="true"
            className={`absolute -top-1 h-4 w-0.5 ${
              met ? "bg-faint" : "bg-ink"
            }`}
            style={{ left: `${clampPercent(threshold)}%` }}
          />
        ) : null}
      </div>
    </div>
  );
}
