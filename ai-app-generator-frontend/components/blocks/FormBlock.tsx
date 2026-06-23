"use client";
import React from "react";
import { SanitizedNode } from "@/lib/schema/types";
import { useConfigStore } from "@/lib/store/useConfigStore";

function collectFields(node: SanitizedNode): { name: string; label: string; required: boolean }[] {
  const out: { name: string; label: string; required: boolean }[] = [];
  const walk = (n: SanitizedNode) => {
    if (n.type.startsWith("field.")) out.push({ name: String(n.props.name ?? n.id), label: String(n.props.label ?? n.props.name ?? n.id), required: Boolean(n.props.required) });
    n.children.forEach(walk);
  };
  node.children.forEach(walk);
  return out;
}

export function FormBlock({ node, title, submitLabel, children }: { node: SanitizedNode; title: string; submitLabel: string; children: React.ReactNode }) {
  const fieldValues = useConfigStore(s => s.fieldValues);
  const setFieldError = useConfigStore(s => s.setFieldError);
  const recordSubmission = useConfigStore(s => s.recordSubmission);
  const [submitted, setSubmitted] = React.useState(false);

  const fields = React.useMemo(() => collectFields(node), [node]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    let valid = true;
    const collected: Record<string, unknown> = {};
    for (const f of fields) {
      const value = fieldValues[f.name];
      if (f.required && (value === undefined || value === null || value === "")) {
        setFieldError(f.name, `${f.label} is required`);
        valid = false;
      } else {
        setFieldError(f.name, null);
      }
      if (value !== undefined && value !== null && value !== "") collected[f.name] = value;
    }
    if (!valid) { setSubmitted(false); return; }
    recordSubmission(title, collected);
    setSubmitted(true);
  }

  return (
    <div className="rounded-lg border border-border bg-surface-2 overflow-hidden shadow-card">
      <div className="flex items-center gap-3 px-4 py-3 bg-surface-3 border-b border-border">
        <div className="w-1.5 h-1.5 rounded-full bg-amber" />
        <h3 className="text-sm font-semibold text-text-primary">{title}</h3>
      </div>
      <form onSubmit={handleSubmit} className="p-4 flex flex-col gap-4">
        {children}
        <div className="flex items-center gap-3 pt-2 border-t border-border">
          <button type="submit" className="rounded bg-amber text-surface-0 hover:bg-amber-bright px-4 py-2 text-sm font-semibold transition-all">
            {submitLabel}
          </button>
          {submitted && (
            <span className="flex items-center gap-1.5 text-xs text-teal animate-fade-in">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><circle cx="6" cy="6" r="5" stroke="#00D4AA" strokeWidth="1.2"/><path d="M3.5 6l2 2 3-3" stroke="#00D4AA" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              Submitted — see below
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
