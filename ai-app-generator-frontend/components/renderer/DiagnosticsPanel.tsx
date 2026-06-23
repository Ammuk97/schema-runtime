"use client";

import { Diagnostic } from "@/lib/schema/types";

const SEV: Record<Diagnostic["severity"], { cls: string; dot: string; label: string }> = {
  error:   { cls: "border-coral-dim bg-coral-muted text-coral",   dot: "bg-coral",   label: "ERR"  },
  warning: { cls: "border-amber-dim bg-amber-muted text-amber",   dot: "bg-amber",   label: "WARN" },
  info:    { cls: "border-violet-dim bg-violet-muted text-violet", dot: "bg-violet",  label: "INFO" },
};

export function DiagnosticsPanel({
  diagnostics,
}: {
  diagnostics: Diagnostic[];
  stats: { nodeCount: number; unsupportedCount: number; defaultedFieldCount: number };
}) {
  if (diagnostics.length === 0) {
    return (
      <div className="flex items-center gap-2 text-xs text-teal font-mono py-1">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <circle cx="7" cy="7" r="6" stroke="#00D4AA" strokeWidth="1.2"/>
          <path d="M4 7l2 2 4-4" stroke="#00D4AA" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        Config is fully well-formed — no issues found.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      {diagnostics.map((d, i) => {
        const s = SEV[d.severity];
        return (
          <div key={i} className={`relative flex items-start gap-3 rounded border px-3 py-2 ${s.cls}`}>
            <div className={`mt-1 flex-shrink-0 w-1.5 h-1.5 rounded-full ${s.dot}`} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-mono font-bold opacity-80">{s.label}</span>
                <code className="text-[10px] font-mono opacity-60">{d.nodeType}#{d.nodeId}</code>
              </div>
              <p className="text-xs mt-0.5 leading-relaxed opacity-90">{d.message}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
