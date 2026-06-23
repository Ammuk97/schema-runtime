export function SkeletonLine({ width = "w-full", h = "h-3" }: { width?: string; h?: string }) {
  return <div className={`${h} ${width} rounded loading-shimmer`} />;
}

export function SkeletonTable({ rows = 4, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="rounded-md border border-border overflow-hidden">
      <div className="flex bg-surface-2 border-b border-border px-3 py-2.5 gap-4">
        {Array.from({ length: cols }).map((_, i) => <SkeletonLine key={i} width="w-20" h="h-2.5" />)}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex items-center px-3 py-3 gap-4 border-b border-border last:border-0">
          {Array.from({ length: cols }).map((_, c) => (
            <SkeletonLine key={c} width={c % 3 === 0 ? "w-16" : "w-24"} h="h-2.5" />
          ))}
        </div>
      ))}
    </div>
  );
}

export function SkeletonStat() {
  return (
    <div className="data-card p-4 flex flex-col gap-3">
      <SkeletonLine width="w-1/3" h="h-2.5" />
      <SkeletonLine width="w-1/2" h="h-7" />
    </div>
  );
}

export function SkeletonChart() {
  return (
    <div className="data-card p-4">
      <SkeletonLine width="w-1/4" h="h-2.5" />
      <div className="mt-4 flex items-end gap-2 h-36">
        {[40, 70, 55, 90, 65, 80].map((h, i) => (
          <div key={i} className="flex-1 rounded-sm loading-shimmer" style={{ height: `${h}%` }} />
        ))}
      </div>
    </div>
  );
}
