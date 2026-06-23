"use client";

/**
 * components/fields/InputFields.tsx
 *
 * Every field.* type in the registry maps to one of these. They're
 * grouped in one file deliberately — each is ~15 lines of actual
 * difference (input type, value coercion) wrapped in the same
 * FieldShell + store-binding pattern, so splitting them into six files
 * would add navigation overhead without adding clarity. A field type
 * complex enough to need its own file (e.g. a rich date-range picker)
 * should still get one.
 */

import React from "react";
import { useConfigStore } from "@/lib/store/useConfigStore";
import { FieldShell, inputClass } from "./FieldShell";
import { FieldOption } from "@/lib/schema/types";

interface BaseFieldProps {
  id: string;
  name: string;
  label: string;
  required?: boolean;
  placeholder?: string;
  helpText?: string;
}

function useFieldBinding(name: string) {
  const value = useConfigStore((s) => s.fieldValues[name]);
  const error = useConfigStore((s) => s.fieldErrors[name]);
  const setFieldValue = useConfigStore((s) => s.setFieldValue);
  const setFieldError = useConfigStore((s) => s.setFieldError);
  return { value, error, setFieldValue, setFieldError };
}

export function TextField({ id, name, label, required, placeholder, helpText }: BaseFieldProps) {
  const { value, error, setFieldValue, setFieldError } = useFieldBinding(name);
  return (
    <FieldShell label={label} required={required} htmlFor={id} error={error} helpText={helpText}>
      <input
        id={id}
        type="text"
        className={inputClass}
        placeholder={placeholder}
        value={typeof value === "string" ? value : ""}
        onChange={(e) => {
          setFieldValue(name, e.target.value);
          if (error) setFieldError(name, null);
        }}
      />
    </FieldShell>
  );
}

export function TextareaField({ id, name, label, required, placeholder, helpText }: BaseFieldProps) {
  const { value, error, setFieldValue, setFieldError } = useFieldBinding(name);
  return (
    <FieldShell label={label} required={required} htmlFor={id} error={error} helpText={helpText}>
      <textarea
        id={id}
        rows={3}
        className={inputClass}
        placeholder={placeholder}
        value={typeof value === "string" ? value : ""}
        onChange={(e) => {
          setFieldValue(name, e.target.value);
          if (error) setFieldError(name, null);
        }}
      />
    </FieldShell>
  );
}

export function NumberField({ id, name, label, required, placeholder, helpText }: BaseFieldProps) {
  const { value, error, setFieldValue, setFieldError } = useFieldBinding(name);
  return (
    <FieldShell label={label} required={required} htmlFor={id} error={error} helpText={helpText}>
      <input
        id={id}
        type="number"
        className={inputClass}
        placeholder={placeholder}
        value={typeof value === "number" ? value : ""}
        onChange={(e) => {
          const n = e.target.value === "" ? "" : Number(e.target.value);
          setFieldValue(name, n);
          if (error) setFieldError(name, null);
        }}
      />
    </FieldShell>
  );
}

export function DateField({ id, name, label, required, helpText }: BaseFieldProps) {
  const { value, error, setFieldValue, setFieldError } = useFieldBinding(name);
  return (
    <FieldShell label={label} required={required} htmlFor={id} error={error} helpText={helpText}>
      <input
        id={id}
        type="date"
        className={inputClass}
        value={typeof value === "string" ? value : ""}
        onChange={(e) => {
          setFieldValue(name, e.target.value);
          if (error) setFieldError(name, null);
        }}
      />
    </FieldShell>
  );
}

export function CheckboxField({ id, name, label, helpText }: BaseFieldProps) {
  const { value, setFieldValue } = useFieldBinding(name);
  return (
    <div className="flex items-start gap-2">
      <input
        id={id}
        type="checkbox"
        className="mt-0.5 h-4 w-4 rounded border-ink-line bg-ink accent-amber"
        checked={Boolean(value)}
        onChange={(e) => setFieldValue(name, e.target.checked)}
      />
      <div>
        <label htmlFor={id} className="text-sm text-paper">
          {label}
        </label>
        {helpText ? <p className="text-xs text-muted/70">{helpText}</p> : null}
      </div>
    </div>
  );
}

export function SelectField({
  id,
  name,
  label,
  required,
  helpText,
  options,
}: BaseFieldProps & { options: FieldOption[] }) {
  const { value, error, setFieldValue, setFieldError } = useFieldBinding(name);
  return (
    <FieldShell label={label} required={required} htmlFor={id} error={error} helpText={helpText}>
      {options.length === 0 ? (
        <p className="rounded border border-dashed border-violet/40 bg-violet/5 px-3 py-2 text-xs text-violet">
          no options configured for this field — select disabled
        </p>
      ) : (
        <select
          id={id}
          className={inputClass}
          value={typeof value === "string" ? value : ""}
          onChange={(e) => {
            setFieldValue(name, e.target.value);
            if (error) setFieldError(name, null);
          }}
        >
          <option value="" disabled>
            Select…
          </option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      )}
    </FieldShell>
  );
}
