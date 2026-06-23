import React from "react";

export function FieldShell({
  label, required, htmlFor, error, helpText, children,
}: {
  label: string; required?: boolean; htmlFor: string;
  error?: string; helpText?: string; children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="flex items-center gap-1 text-[11px] font-mono font-medium text-text-secondary uppercase tracking-wider">
        {label}
        {required && <span className="text-coral text-xs leading-none">*</span>}
      </label>
      {children}
      {error ? (
        <p className="flex items-center gap-1 text-[11px] text-coral">
          <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor"><path d="M5 1L9.3 8.5H.7L5 1zm0 2.5v2h-.7V3.5H5zm-.35 3.3h.7v.7h-.7v-.7z"/></svg>
          {error}
        </p>
      ) : helpText ? (
        <p className="text-[11px] text-text-tertiary">{helpText}</p>
      ) : null}
    </div>
  );
}

export const inputClass =
  "w-full rounded border border-border bg-surface-3 px-3 py-2 text-sm text-text-primary placeholder:text-text-tertiary outline-none transition-all duration-150 focus:border-amber focus:bg-surface-2 focus:shadow-amber-glow/20";
