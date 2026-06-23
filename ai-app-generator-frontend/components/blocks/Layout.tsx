"use client";
import React, { useState } from "react";

const GAP: Record<string, string> = { sm: "gap-2", md: "gap-4", lg: "gap-6" };

export function LayoutStack({ gap, children }: { gap?: string; children: React.ReactNode }) {
  return <div className={`flex flex-col ${GAP[gap as string] ?? GAP.md}`}>{children}</div>;
}

export function LayoutGrid({ columns, gap, children }: { columns: number; gap?: string; children: React.ReactNode[] }) {
  return (
    <div className={`grid ${GAP[gap as string] ?? GAP.md}`} style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
      {children}
    </div>
  );
}

export function LayoutTabs({ tabLabels, children }: { tabLabels: string[]; children: React.ReactNode[] }) {
  const [active, setActive] = useState(0);
  return (
    <div className="rounded-lg border border-border overflow-hidden">
      <div className="flex border-b border-border bg-surface-2">
        {children.map((_, i) => (
          <button key={i} onClick={() => setActive(i)}
            className={`px-4 py-2.5 text-xs font-mono border-b-2 transition-all ${
              active === i ? "border-amber text-text-primary bg-surface-3" : "border-transparent text-text-secondary hover:text-text-primary"
            }`}>
            {tabLabels[i] ?? `Tab ${i + 1}`}
          </button>
        ))}
      </div>
      <div className="p-4 bg-surface-1">{children[active]}</div>
    </div>
  );
}

export function Heading({ text, level }: { text: string; level: number }) {
  if (level <= 1) return <h1 className="text-2xl font-bold tracking-tight text-text-primary">{text}</h1>;
  if (level === 2) return (
    <div className="flex items-center gap-3">
      <div className="w-0.5 h-5 rounded-full bg-amber" />
      <h2 className="text-base font-semibold text-text-primary">{text}</h2>
    </div>
  );
  return <h3 className="text-[11px] font-mono font-semibold uppercase tracking-widest text-text-secondary">{text}</h3>;
}

export function BodyText({ text }: { text: string }) {
  if (!text) return null;
  return <p className="text-sm leading-relaxed text-text-secondary">{text}</p>;
}

export function ButtonBlock({ label, variant }: { label: string; variant: string }) {
  return variant === "secondary"
    ? <button className="rounded border border-border text-text-secondary hover:border-amber hover:text-text-primary px-4 py-2 text-sm font-medium transition-all">{label}</button>
    : <button className="rounded bg-amber text-surface-0 hover:bg-amber-bright px-4 py-2 text-sm font-semibold transition-all shadow-amber-glow">{label}</button>;
}
