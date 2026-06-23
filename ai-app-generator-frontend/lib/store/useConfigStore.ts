/**
 * lib/store/useConfigStore.ts
 *
 * One global store for everything generated UI needs to share state
 * across: form field values keyed by field name (not node id, so two
 * forms referencing the same field name intentionally share state —
 * e.g. a filter mirrored in two places), per-field validation errors,
 * and a small log of submissions so the demo can show "this is really
 * wired up" without a backend.
 *
 * Keeping this as a single flat store (vs. one store per form instance)
 * mirrors how the real runtime would work: forms are generated at
 * request time from config, so there's no stable place to put
 * per-instance React state that would survive a config reload.
 */

import { create } from "zustand";

export interface SubmissionRecord {
  id: string;
  formTitle: string;
  values: Record<string, unknown>;
  submittedAt: string;
}

interface ConfigStoreState {
  fieldValues: Record<string, unknown>;
  fieldErrors: Record<string, string>;
  submissions: SubmissionRecord[];

  setFieldValue: (name: string, value: unknown) => void;
  setFieldError: (name: string, message: string | null) => void;
  clearFieldErrors: (names: string[]) => void;
  recordSubmission: (formTitle: string, values: Record<string, unknown>) => void;
  resetFields: (names: string[]) => void;
}

export const useConfigStore = create<ConfigStoreState>((set) => ({
  fieldValues: {},
  fieldErrors: {},
  submissions: [],

  setFieldValue: (name, value) =>
    set((state) => ({ fieldValues: { ...state.fieldValues, [name]: value } })),

  setFieldError: (name, message) =>
    set((state) => {
      const next = { ...state.fieldErrors };
      if (message) next[name] = message;
      else delete next[name];
      return { fieldErrors: next };
    }),

  clearFieldErrors: (names) =>
    set((state) => {
      const next = { ...state.fieldErrors };
      names.forEach((n) => delete next[n]);
      return { fieldErrors: next };
    }),

  recordSubmission: (formTitle, values) =>
    set((state) => ({
      submissions: [
        {
          id: `sub-${Date.now()}`,
          formTitle,
          values,
          submittedAt: new Date().toISOString(),
        },
        ...state.submissions,
      ].slice(0, 10),
    })),

  resetFields: (names) =>
    set((state) => {
      const next = { ...state.fieldValues };
      names.forEach((n) => delete next[n]);
      return { fieldValues: next };
    }),
}));
