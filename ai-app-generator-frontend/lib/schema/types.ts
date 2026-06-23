/**
 * lib/schema/types.ts
 *
 * The "metadata" contract. A RawNode is what arrives over the wire —
 * untrusted, possibly malformed. A SanitizedNode is what the renderer
 * is allowed to consume — every field has been checked or defaulted.
 *
 * Keeping these as two distinct types (rather than one optional-everything
 * type) is the load-bearing decision in this codebase: it forces every
 * raw value to pass through validate.ts before a component ever sees it,
 * so component code can assume well-typed props and stay simple.
 */

// ---- Raw (untrusted) config shape -----------------------------------

export interface RawNode {
  id?: unknown;
  type?: unknown;
  props?: unknown;
  children?: unknown;
}

export interface RawAppConfig {
  appName?: unknown;
  description?: unknown;
  root?: unknown;
}

// ---- Sanitized (trusted) shape ---------------------------------------

export type NodeType =
  | "layout.stack"
  | "layout.grid"
  | "layout.tabs"
  | "text.heading"
  | "text.body"
  | "form"
  | "field.text"
  | "field.number"
  | "field.select"
  | "field.checkbox"
  | "field.textarea"
  | "field.date"
  | "table"
  | "dashboard"
  | "card.stat"
  | "chart.bar"
  | "button"
  | "__unsupported__"; // synthetic type assigned to anything unrecognized

export interface SanitizedNode {
  id: string;
  type: NodeType;
  /** The original type string as authored, kept for diagnostics/display even when unsupported. */
  originalType: string;
  props: Record<string, unknown>;
  children: SanitizedNode[];
}

export interface SanitizedAppConfig {
  appName: string;
  description: string;
  root: SanitizedNode;
}

// ---- Diagnostics -------------------------------------------------------

export type DiagnosticSeverity = "info" | "warning" | "error";

export interface Diagnostic {
  severity: DiagnosticSeverity;
  nodeId: string;
  nodeType: string;
  message: string;
}

export interface SanitizeResult {
  config: SanitizedAppConfig;
  diagnostics: Diagnostic[];
  stats: {
    nodeCount: number;
    unsupportedCount: number;
    defaultedFieldCount: number;
  };
}

// ---- Field option shape used by select fields --------------------------

export interface FieldOption {
  label: string;
  value: string;
}

// ---- Table column shape -------------------------------------------------

export interface TableColumn {
  key: string;
  label: string;
  type?: "text" | "number" | "date" | "badge";
}
