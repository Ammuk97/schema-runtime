"use client";

import React, { useEffect, useMemo, useState } from "react";
import { sanitizeAppConfig } from "@/lib/schema/validate";
import { SchemaRenderer } from "@/components/renderer/SchemaRenderer";
import { DiagnosticsPanel } from "@/components/renderer/DiagnosticsPanel";
import { useConfigStore } from "@/lib/store/useConfigStore";

const SAMPLES = [
  { key: "dashboard", label: "Dashboard", file: "/configs/dashboard.json", desc: "Stats, chart, table" },
  { key: "form",      label: "Form",      file: "/configs/form.json",      desc: "Multi-field with validation" },
  { key: "broken",    label: "Broken config", file: "/configs/broken.json", desc: "11 intentional errors" },
] as const;

const SEVERITY_DOT: Record<string, string> = {
  error: "bg-coral",
  warning: "bg-amber",
  info: "bg-violet",
};

export default function WorkbenchPage() {
  const [activeSample, setActiveSample] = useState<(typeof SAMPLES)[number]["key"]>("dashboard");
  const [rawText, setRawText] = useState("");
  const [parseError, setParseError] = useState<string | null>(null);
  const [diagOpen, setDiagOpen] = useState(true);
  const [subOpen, setSubOpen] = useState(true);
  const submissions = useConfigStore((s) => s.submissions);

  useEffect(() => {
    const sample = SAMPLES.find((s) => s.key === activeSample);
    if (!sample) return;
    fetch(sample.file).then((r) => r.text()).then(setRawText);
  }, [activeSample]);

  const parsed = useMemo(() => {
    try {
      const json = JSON.parse(rawText);
      setParseError(null);
      return json;
    } catch (err) {
      setParseError(err instanceof Error ? err.message : "invalid JSON");
      return null;
    }
  }, [rawText]);

  const result = useMemo(() => {
    if (parsed === null) return null;
    return sanitizeAppConfig(parsed);
  }, [parsed]);

  const errorCount  = result?.diagnostics.filter(d => d.severity === "error").length ?? 0;
  const warnCount   = result?.diagnostics.filter(d => d.severity === "warning").length ?? 0;

  return (
    <div className="dot-grid min-h-screen flex flex-col">
      {/* ── HEADER ── */}
      <header className="sticky top-0 z-40 border-b border-border bg-surface-1/90 backdrop-blur-md">
        <div className="mx-auto max-w-[1600px] px-6">
          <div className="flex h-14 items-center justify-between gap-6">
            {/* Brand */}
            <div className="flex items-center gap-3">
              <div className="flex h-7 w-7 items-center justify-center rounded bg-amber/10 border border-amber/30">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <rect x="1" y="1" width="5" height="5" rx="1" fill="#F0A500" opacity="0.9"/>
                  <rect x="8" y="1" width="5" height="5" rx="1" fill="#F0A500" opacity="0.5"/>
                  <rect x="1" y="8" width="5" height="5" rx="1" fill="#F0A500" opacity="0.5"/>
                  <rect x="8" y="8" width="5" height="5" rx="1" fill="#F0A500" opacity="0.2"/>
                </svg>
              </div>
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-semibold text-text-primary tracking-tight">Schema Runtime</span>
                  <span className="text-[10px] font-mono text-amber/70 border border-amber/20 bg-amber/5 rounded px-1.5 py-0.5">v0.1</span>
                </div>
              </div>
            </div>

            {/* Centre breadcrumb */}
            <div className="hidden md:flex items-center gap-2 text-[11px] font-mono text-text-tertiary">
              <span className="text-amber/60">▸</span>
              <span>Track A</span>
              <span className="text-border-bright">·</span>
              <span>Frontend Engineer</span>
              <span className="text-border-bright">·</span>
              <span className="text-text-secondary">AI App Generator</span>
            </div>

            {/* Right status */}
            <div className="flex items-center gap-3">
              {result && (
                <div className="hidden sm:flex items-center gap-3 text-[11px] font-mono">
                  <span className="flex items-center gap-1.5 text-text-tertiary">
                    <span className="status-dot bg-teal/80 animate-pulse" />
                    {result.stats.nodeCount} nodes
                  </span>
                  {errorCount > 0  && <span className="flex items-center gap-1 text-coral"><span className="status-dot bg-coral"/>{errorCount} err</span>}
                  {warnCount > 0   && <span className="flex items-center gap-1 text-amber"><span className="status-dot bg-amber"/>{warnCount} warn</span>}
                </div>
              )}
              <div className="h-4 w-px bg-border" />
              <div className="text-[10px] font-mono text-text-tertiary">
                {parseError ? <span className="text-coral">⚠ parse error</span> : <span className="text-teal">✓ valid JSON</span>}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ── SAMPLE TABS ── */}
      <div className="border-b border-border bg-surface-1/60">
        <div className="mx-auto max-w-[1600px] px-6">
          <div className="flex items-end gap-0">
            {SAMPLES.map((s) => (
              <button
                key={s.key}
                onClick={() => setActiveSample(s.key)}
                className={`tab-btn ${activeSample === s.key ? "active" : ""}`}
              >
                <span className={`status-dot ${activeSample === s.key ? "bg-amber" : "bg-border-bright"}`} />
                <span>{s.label}</span>
                <span className="hidden sm:inline text-[10px] text-text-tertiary">— {s.desc}</span>
              </button>
            ))}
            <div className="ml-auto flex items-center gap-2 pb-2">
              <span className="text-[10px] font-mono text-text-tertiary">Paste your own JSON →</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── MAIN SPLIT PANE ── */}
      <div className="mx-auto w-full max-w-[1600px] flex-1 px-6 py-5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 h-full">

          {/* LEFT — Code editor */}
          <div className="flex flex-col gap-0 rounded-lg overflow-hidden border border-border shadow-panel">
            {/* Editor titlebar */}
            <div className="flex items-center justify-between bg-surface-2 border-b border-border px-4 py-2.5">
              <div className="flex items-center gap-2">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-coral/60" />
                  <div className="w-2.5 h-2.5 rounded-full bg-amber/60" />
                  <div className="w-2.5 h-2.5 rounded-full bg-teal/60" />
                </div>
                <span className="ml-2 text-[11px] font-mono text-text-tertiary">
                  {SAMPLES.find(s => s.key === activeSample)?.key ?? "config"}.json
                </span>
              </div>
              <div className="flex items-center gap-2 text-[10px] font-mono text-text-tertiary">
                <span>JSON</span>
                <span className="text-border-bright">·</span>
                <span>{rawText.split('\n').length} lines</span>
              </div>
            </div>
            {/* Line numbers + textarea */}
            <div className="relative flex flex-1 bg-surface-0 overflow-hidden" style={{ minHeight: 500 }}>
              {/* Line numbers column */}
              <div className="select-none flex flex-col items-end pt-3 pb-3 px-3 bg-surface-1 border-r border-border text-[11px] font-mono text-text-tertiary leading-relaxed min-w-[40px] overflow-hidden">
                {rawText.split('\n').map((_, i) => (
                  <div key={i} style={{ lineHeight: '1.625rem' }}>{i + 1}</div>
                ))}
              </div>
              <textarea
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                spellCheck={false}
                className="code-editor flex-1 pt-3 pb-3 pl-4 pr-4 scrollbar-thin"
                style={{ lineHeight: '1.625rem' }}
                placeholder='{ "appName": "...", "root": { "type": "layout.stack", ... } }'
              />
            </div>
            {/* Editor statusbar */}
            {parseError && (
              <div className="flex items-center gap-2 bg-coral-muted border-t border-coral-dim px-4 py-2 text-[11px] font-mono text-coral">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                  <path d="M6 1L11.2 10H.8L6 1zm0 2L2.5 9h7L6 3zM5.5 6h1v2h-1V6zm0-2h1v1.5h-1V4z"/>
                </svg>
                {parseError} — showing last valid render
              </div>
            )}
            {!parseError && (
              <div className="flex items-center gap-4 bg-surface-2 border-t border-border px-4 py-1.5 text-[10px] font-mono text-text-tertiary">
                <span className="flex items-center gap-1"><span className="text-teal">✓</span> Valid JSON</span>
                <span>·</span>
                <span>{rawText.length} chars</span>
                <span>·</span>
                <span>{JSON.stringify(parsed ?? {}, null, 0).length} minified</span>
              </div>
            )}
          </div>

          {/* RIGHT — Live preview */}
          <div className="flex flex-col gap-0 rounded-lg overflow-hidden border border-border shadow-panel">
            {/* Preview titlebar */}
            <div className="flex items-center justify-between bg-surface-2 border-b border-border px-4 py-2.5">
              <div className="flex items-center gap-2">
                <div className="flex h-5 w-5 items-center justify-center rounded bg-teal/10 border border-teal/20">
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <circle cx="5" cy="5" r="3.5" stroke="#00D4AA" strokeWidth="1.2"/>
                    <circle cx="5" cy="5" r="1.5" fill="#00D4AA" className="animate-pulse"/>
                  </svg>
                </div>
                <span className="text-[11px] font-mono text-text-secondary">Live output</span>
              </div>
              {result && (
                <div className="text-[10px] font-mono text-text-tertiary">
                  {result.config.appName}
                </div>
              )}
            </div>
            {/* Preview content */}
            <div className="flex-1 overflow-y-auto bg-surface-0 p-6 scrollbar-thin" style={{ minHeight: 500 }}>
              {result ? (
                <div className="animate-fade-in">
                  <SchemaRenderer node={result.config.root} />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
                  <div className="w-10 h-10 rounded-full bg-surface-3 border border-border flex items-center justify-center">
                    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                      <path d="M9 2v14M2 9h14" stroke="#4A5568" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                  </div>
                  <p className="text-sm text-text-tertiary">Paste valid JSON to see it rendered here</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── DIAGNOSTICS PANEL ── */}
        {result && (
          <div className="mt-5 rounded-lg overflow-hidden border border-border shadow-card animate-slide-up">
            <button
              onClick={() => setDiagOpen(v => !v)}
              className="w-full flex items-center justify-between px-5 py-3 bg-surface-2 hover:bg-surface-3 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-mono font-medium text-text-secondary uppercase tracking-wider">Diagnostics</span>
                <div className="flex items-center gap-2">
                  {errorCount > 0  && <span className="badge-coral">{errorCount} error{errorCount > 1 ? 's' : ''}</span>}
                  {warnCount > 0   && <span className="badge-amber">{warnCount} warning{warnCount > 1 ? 's' : ''}</span>}
                  {result.diagnostics.length === 0 && <span className="badge-teal">✓ clean</span>}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="hidden sm:flex items-center gap-4 text-[10px] font-mono text-text-tertiary">
                  <span><span className="text-text-primary">{result.stats.nodeCount}</span> nodes</span>
                  <span><span className="text-violet">{result.stats.unsupportedCount}</span> unsupported</span>
                  <span><span className="text-amber">{result.stats.defaultedFieldCount}</span> defaulted</span>
                </div>
                <svg className={`w-4 h-4 text-text-tertiary transition-transform ${diagOpen ? 'rotate-180' : ''}`} viewBox="0 0 16 16" fill="currentColor">
                  <path d="M8 10.5L2.5 5h11L8 10.5z"/>
                </svg>
              </div>
            </button>
            {diagOpen && (
              <div className="bg-surface-1 p-4">
                <DiagnosticsPanel diagnostics={result.diagnostics} stats={result.stats} />
              </div>
            )}
          </div>
        )}

        {/* ── FORM SUBMISSIONS ── */}
        {submissions.length > 0 && (
          <div className="mt-5 rounded-lg overflow-hidden border border-border shadow-card animate-slide-up">
            <button
              onClick={() => setSubOpen(v => !v)}
              className="w-full flex items-center justify-between px-5 py-3 bg-surface-2 hover:bg-surface-3 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-mono font-medium text-text-secondary uppercase tracking-wider">Submissions</span>
                <span className="badge-teal">{submissions.length} recorded</span>
              </div>
              <svg className={`w-4 h-4 text-text-tertiary transition-transform ${subOpen ? 'rotate-180' : ''}`} viewBox="0 0 16 16" fill="currentColor">
                <path d="M8 10.5L2.5 5h11L8 10.5z"/>
              </svg>
            </button>
            {subOpen && (
              <div className="bg-surface-1 p-4 flex flex-col gap-3">
                {submissions.map((s) => (
                  <div key={s.id} className="rounded-md border border-border bg-surface-0 overflow-hidden">
                    <div className="flex items-center justify-between px-3 py-2 bg-surface-2 border-b border-border">
                      <span className="text-[11px] font-mono text-text-secondary">{s.formTitle}</span>
                      <span className="text-[10px] font-mono text-text-tertiary">{new Date(s.submittedAt).toLocaleTimeString()}</span>
                    </div>
                    <pre className="p-3 font-mono text-xs text-text-secondary overflow-x-auto scrollbar-thin">
                      {JSON.stringify(s.values, null, 2)}
                    </pre>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── FOOTER ── */}
      <footer className="mt-auto border-t border-border bg-surface-1/50 px-6 py-3">
        <div className="mx-auto max-w-[1600px] flex items-center justify-between text-[10px] font-mono text-text-tertiary">
          <span>Schema Runtime · Track A · Frontend Engineer · Next.js 14 · TypeScript · Tailwind · Zustand</span>
          <span className="flex items-center gap-2">
            <span className="status-dot bg-teal animate-pulse" />
            live
          </span>
        </div>
      </footer>
    </div>
  );
}
