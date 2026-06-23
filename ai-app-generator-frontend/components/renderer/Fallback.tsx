export function UnsupportedFallback({ nodeId, originalType }: { nodeId: string; originalType: string }) {
  return (
    <div className="flex items-start gap-3 rounded-md border border-dashed border-violet-dim bg-violet-muted px-3 py-3">
      <div className="mt-0.5 flex-shrink-0 w-5 h-5 rounded bg-violet/20 flex items-center justify-center text-violet text-[10px] font-mono font-bold">?</div>
      <div>
        <p className="text-xs font-semibold text-violet">Unsupported component</p>
        <p className="text-[11px] font-mono text-violet/60 mt-0.5">type="{originalType}" · id={nodeId}</p>
        <p className="text-[11px] text-violet/50 mt-1">Not in the registry — rest of the app keeps rendering.</p>
      </div>
    </div>
  );
}

export function DataErrorFallback({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-2.5 rounded-md border border-coral-dim bg-coral-muted px-3 py-2.5">
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="flex-shrink-0">
        <circle cx="7" cy="7" r="6" stroke="#FF4D6A" strokeWidth="1.2"/>
        <path d="M7 4v3.5M7 9.5v.5" stroke="#FF4D6A" strokeWidth="1.2" strokeLinecap="round"/>
      </svg>
      <p className="text-xs text-coral">{message}</p>
    </div>
  );
}

export function EmptyState({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-md border border-dashed border-border py-8 text-center">
      <div className="w-8 h-8 rounded-full bg-surface-3 border border-border flex items-center justify-center">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 7h10M7 2v10" stroke="#4A5568" strokeWidth="1.2" strokeLinecap="round"/></svg>
      </div>
      <p className="text-xs text-text-tertiary max-w-[200px]">{label}</p>
    </div>
  );
}
