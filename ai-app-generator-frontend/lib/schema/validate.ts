/**
 * lib/schema/validate.ts
 *
 * This is the piece the brief calls out explicitly: "missing fields,
 * invalid values, unknown components, inconsistent schemas — handle
 * gracefully without breaking."
 *
 * Strategy: sanitize() never throws and never returns undefined. Every
 * code path produces *some* SanitizedNode, even for garbage input — at
 * worst a `__unsupported__` node with a diagnostic explaining why. The
 * renderer is then free to assume every prop it reads is well-typed,
 * because nothing reaches it without passing through here first.
 *
 * A second, independent safety net (NodeErrorBoundary, see
 * components/renderer) catches anything that *still* throws during
 * render — e.g. a bug in a block component itself — so a single bad
 * node can never take down the page.
 */

import { Diagnostic, RawAppConfig, RawNode, SanitizedAppConfig, SanitizedNode, NodeType } from "./types";
import { REGISTRY, isKnownType } from "./registry";

let autoIdCounter = 0;
function nextAutoId(prefix: string): string {
  autoIdCounter += 1;
  return `${prefix}-auto-${autoIdCounter}`;
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function asString(v: unknown, fallback: string): string {
  if (typeof v === "string" && v.trim().length > 0) return v;
  return fallback;
}

function asArray(v: unknown): unknown[] {
  return Array.isArray(v) ? v : [];
}

function pushDiagnostic(
  diagnostics: Diagnostic[],
  severity: Diagnostic["severity"],
  nodeId: string,
  nodeType: string,
  message: string
) {
  diagnostics.push({ severity, nodeId, nodeType, message });
}

/** Type-specific prop coercion. Each entry fixes up known trouble spots for that node type. */
function coerceTypeSpecificProps(
  type: NodeType,
  props: Record<string, unknown>,
  nodeId: string,
  diagnostics: Diagnostic[]
): Record<string, unknown> {
  switch (type) {
    case "field.select": {
      const rawOptions = asArray(props.options);
      const options = rawOptions
        .map((o) => {
          if (isPlainObject(o) && typeof o.value !== "undefined") {
            return {
              label: asString(o.label, String(o.value)),
              value: String(o.value),
            };
          }
          if (typeof o === "string") return { label: o, value: o };
          return null;
        })
        .filter((o): o is { label: string; value: string } => o !== null);
      if (options.length !== rawOptions.length) {
        pushDiagnostic(
          diagnostics,
          "warning",
          nodeId,
          type,
          `${rawOptions.length - options.length} malformed option(s) dropped from select field`
        );
      }
      return { ...props, options };
    }
    case "table": {
      const rawColumns = asArray(props.columns);
      const columns = rawColumns
        .map((c) => {
          if (isPlainObject(c) && typeof c.key === "string" && c.key.length > 0) {
            return {
              key: c.key,
              label: asString(c.label, c.key),
              type: typeof c.type === "string" ? c.type : "text",
            };
          }
          return null;
        })
        .filter(Boolean);
      if (columns.length !== rawColumns.length) {
        pushDiagnostic(
          diagnostics,
          "warning",
          nodeId,
          type,
          `${rawColumns.length - columns.length} malformed column definition(s) dropped from table`
        );
      }
      const pageSize =
        typeof props.pageSize === "number" && props.pageSize > 0 ? props.pageSize : 5;
      return { ...props, columns, dataSource: asString(props.dataSource, ""), pageSize };
    }
    case "layout.grid": {
      const columns =
        typeof props.columns === "number" && props.columns >= 1 && props.columns <= 6
          ? props.columns
          : 2;
      if (props.columns !== undefined && columns !== props.columns) {
        pushDiagnostic(
          diagnostics,
          "info",
          nodeId,
          type,
          `invalid "columns" value, clamped to default grid of ${columns}`
        );
      }
      return { ...props, columns };
    }
    case "card.stat": {
      const format = ["number", "currency", "percent"].includes(props.format as string)
        ? props.format
        : "number";
      return { ...props, format };
    }
    default:
      return props;
  }
}

function sanitizeNode(
  raw: unknown,
  diagnostics: Diagnostic[],
  stats: { nodeCount: number; unsupportedCount: number; defaultedFieldCount: number },
  pathHint: string
): SanitizedNode {
  stats.nodeCount += 1;

  if (!isPlainObject(raw)) {
    stats.unsupportedCount += 1;
    const id = nextAutoId(pathHint);
    pushDiagnostic(diagnostics, "error", id, "unknown", "node is not an object — skipped and replaced with a placeholder");
    return { id, type: "__unsupported__", originalType: typeof raw, props: {}, children: [] };
  }

  const node = raw as RawNode;
  const id = typeof node.id === "string" && node.id.length > 0 ? node.id : nextAutoId(pathHint);

  const rawType = typeof node.type === "string" ? node.type : "";
  if (!rawType) {
    stats.unsupportedCount += 1;
    pushDiagnostic(diagnostics, "error", id, "unknown", "node is missing a \"type\" — rendered as fallback");
    return { id, type: "__unsupported__", originalType: "(missing)", props: {}, children: [] };
  }

  if (!isKnownType(rawType)) {
    stats.unsupportedCount += 1;
    pushDiagnostic(
      diagnostics,
      "warning",
      id,
      rawType,
      `unrecognized component type "${rawType}" — rendered as a safe fallback instead of crashing`
    );
    return { id, type: "__unsupported__", originalType: rawType, props: {}, children: [] };
  }

  const type = rawType as NodeType;
  const spec = REGISTRY[type];

  const rawProps = isPlainObject(node.props) ? node.props : {};
  if (node.props !== undefined && !isPlainObject(node.props)) {
    pushDiagnostic(diagnostics, "warning", id, type, `"props" was not an object — ignored, defaults used`);
  }

  const props: Record<string, unknown> = { ...spec.defaults, ...rawProps };

  for (const requiredKey of spec.requiredProps) {
    const value = rawProps[requiredKey];
    const missing =
      value === undefined ||
      value === null ||
      (typeof value === "string" && value.trim() === "") ||
      (Array.isArray(value) && value.length === 0 && requiredKey !== "children");
    if (missing) {
      stats.defaultedFieldCount += 1;
      pushDiagnostic(
        diagnostics,
        "warning",
        id,
        type,
        `required prop "${requiredKey}" missing — defaulted to keep the component renderable`
      );
      props[requiredKey] = spec.defaults[requiredKey];
    }
  }

  const finalProps = coerceTypeSpecificProps(type, props, id, diagnostics);

  let children: SanitizedNode[] = [];
  const rawChildren = node.children;
  if (spec.allowsChildren) {
    if (rawChildren === undefined) {
      children = [];
    } else if (!Array.isArray(rawChildren)) {
      pushDiagnostic(diagnostics, "warning", id, type, `"children" was not an array — ignored`);
      children = [];
    } else {
      children = rawChildren.map((child, idx) =>
        sanitizeNode(child, diagnostics, stats, `${id}-child-${idx}`)
      );
    }
  } else if (Array.isArray(rawChildren) && rawChildren.length > 0) {
    pushDiagnostic(
      diagnostics,
      "info",
      id,
      type,
      `"${spec.label}" does not support children — ${rawChildren.length} child node(s) ignored`
    );
  }

  return { id, type, originalType: rawType, props: finalProps, children };
}

export function sanitizeAppConfig(raw: unknown): {
  config: SanitizedAppConfig;
  diagnostics: Diagnostic[];
  stats: { nodeCount: number; unsupportedCount: number; defaultedFieldCount: number };
} {
  autoIdCounter = 0;
  const diagnostics: Diagnostic[] = [];
  const stats = { nodeCount: 0, unsupportedCount: 0, defaultedFieldCount: 0 };

  if (!isPlainObject(raw)) {
    pushDiagnostic(diagnostics, "error", "root", "unknown", "top-level config is not a JSON object — rendered an empty shell");
    return {
      config: {
        appName: "Untitled app",
        description: "",
        root: { id: "root", type: "layout.stack", originalType: "layout.stack", props: {}, children: [] },
      },
      diagnostics,
      stats,
    };
  }

  const cfg = raw as RawAppConfig;
  const appName = asString(cfg.appName, "Untitled app");
  const description = asString(cfg.description, "");

  let root: SanitizedNode;
  if (cfg.root === undefined) {
    pushDiagnostic(diagnostics, "error", "root", "unknown", `config has no "root" node — rendered an empty shell`);
    root = { id: "root", type: "layout.stack", originalType: "layout.stack", props: {}, children: [] };
  } else {
    root = sanitizeNode(cfg.root, diagnostics, stats, "root");
  }

  return { config: { appName, description, root }, diagnostics, stats };
}
