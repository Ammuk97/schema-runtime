/**
 * lib/schema/registry.ts
 *
 * Single source of truth for "what does a node of type X need to be
 * safely rendered". validate.ts reads this to sanitize incoming config;
 * SchemaRenderer.tsx reads the *type* set here to pick a component.
 *
 * Adding a new block to the runtime means adding one entry here and one
 * component in components/blocks (or components/fields) — nothing else
 * in the engine needs to change. That's the extensibility requirement
 * from the brief: new component types shouldn't require touching the
 * validator, the renderer, or the store.
 */

import { NodeType } from "./types";

export interface NodeSpec {
  /** Props that must be present (after defaulting) for the node to render its real content. */
  requiredProps: string[];
  /** Applied for any prop not supplied at all. */
  defaults: Record<string, unknown>;
  /** Whether this node type is allowed to have children in the tree. */
  allowsChildren: boolean;
  /** True for field.* leaf inputs — used by FormBlock to know what counts as a field vs. decoration. */
  isFormField: boolean;
  /** Human label used in diagnostics and the unsupported-component fallback. */
  label: string;
}

export const REGISTRY: Record<NodeType, NodeSpec> = {
  "layout.stack": {
    requiredProps: [],
    defaults: { gap: "md" },
    allowsChildren: true,
    isFormField: false,
    label: "Stack layout",
  },
  "layout.grid": {
    requiredProps: [],
    defaults: { columns: 2, gap: "md" },
    allowsChildren: true,
    isFormField: false,
    label: "Grid layout",
  },
  "layout.tabs": {
    requiredProps: [],
    defaults: { tabs: [] },
    allowsChildren: true,
    isFormField: false,
    label: "Tabs layout",
  },
  "text.heading": {
    requiredProps: ["text"],
    defaults: { text: "Untitled section", level: 2 },
    allowsChildren: false,
    isFormField: false,
    label: "Heading",
  },
  "text.body": {
    requiredProps: ["text"],
    defaults: { text: "" },
    allowsChildren: false,
    isFormField: false,
    label: "Body text",
  },
  form: {
    requiredProps: ["title"],
    defaults: { title: "Untitled form", submitLabel: "Submit" },
    allowsChildren: true,
    isFormField: false,
    label: "Form",
  },
  "field.text": {
    requiredProps: ["name", "label"],
    defaults: { name: "", label: "Untitled field", required: false },
    allowsChildren: false,
    isFormField: true,
    label: "Text field",
  },
  "field.number": {
    requiredProps: ["name", "label"],
    defaults: { name: "", label: "Untitled field", required: false },
    allowsChildren: false,
    isFormField: true,
    label: "Number field",
  },
  "field.select": {
    requiredProps: ["name", "label", "options"],
    defaults: { name: "", label: "Untitled field", required: false, options: [] },
    allowsChildren: false,
    isFormField: true,
    label: "Select field",
  },
  "field.checkbox": {
    requiredProps: ["name", "label"],
    defaults: { name: "", label: "Untitled field", required: false },
    allowsChildren: false,
    isFormField: true,
    label: "Checkbox field",
  },
  "field.textarea": {
    requiredProps: ["name", "label"],
    defaults: { name: "", label: "Untitled field", required: false },
    allowsChildren: false,
    isFormField: true,
    label: "Textarea field",
  },
  "field.date": {
    requiredProps: ["name", "label"],
    defaults: { name: "", label: "Untitled field", required: false },
    allowsChildren: false,
    isFormField: true,
    label: "Date field",
  },
  table: {
    requiredProps: ["columns", "dataSource"],
    defaults: { columns: [], dataSource: "", pageSize: 5 },
    allowsChildren: false,
    isFormField: false,
    label: "Table",
  },
  dashboard: {
    requiredProps: ["title"],
    defaults: { title: "Dashboard" },
    allowsChildren: true,
    isFormField: false,
    label: "Dashboard",
  },
  "card.stat": {
    requiredProps: ["label", "dataSource"],
    defaults: { label: "Metric", dataSource: "", format: "number" },
    allowsChildren: false,
    isFormField: false,
    label: "Stat card",
  },
  "chart.bar": {
    requiredProps: ["title", "dataSource", "xKey", "yKey"],
    defaults: { title: "Chart", dataSource: "", xKey: "", yKey: "" },
    allowsChildren: false,
    isFormField: false,
    label: "Bar chart",
  },
  button: {
    requiredProps: ["label"],
    defaults: { label: "Button", variant: "primary" },
    allowsChildren: false,
    isFormField: false,
    label: "Button",
  },
  __unsupported__: {
    requiredProps: [],
    defaults: {},
    allowsChildren: false,
    isFormField: false,
    label: "Unsupported component",
  },
};

export const KNOWN_TYPES = new Set<string>(Object.keys(REGISTRY).filter((t) => t !== "__unsupported__"));

export function isKnownType(type: string): type is NodeType {
  return KNOWN_TYPES.has(type);
}
