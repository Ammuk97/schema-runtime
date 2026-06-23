"use client";

/**
 * components/renderer/SchemaRenderer.tsx
 *
 * The one place that maps a SanitizedNode.type to a component. This is
 * intentionally a single switch rather than a class hierarchy or a
 * plugin system — for a runtime with ~15 node types, a switch is the
 * most legible place to see "what can this engine render", and adding
 * a type means adding one case here + one registry entry, nothing more.
 *
 * Every case is wrapped in NodeErrorBoundary, and unrecognized types
 * were already converted to `__unsupported__` by validate.ts — so this
 * function has no path that can throw the whole tree down.
 */

import React from "react";
import { SanitizedNode, FieldOption, TableColumn } from "@/lib/schema/types";
import { NodeErrorBoundary } from "./NodeErrorBoundary";
import { UnsupportedFallback } from "./Fallback";
import { LayoutStack, LayoutGrid, LayoutTabs, Heading, BodyText, ButtonBlock } from "../blocks/Layout";
import { FormBlock } from "../blocks/FormBlock";
import { DashboardBlock } from "../blocks/DashboardBlock";
import { TableBlock } from "../blocks/TableBlock";
import { StatCard } from "../blocks/StatCard";
import { BarChart } from "../blocks/BarChart";
import {
  TextField,
  TextareaField,
  NumberField,
  DateField,
  CheckboxField,
  SelectField,
} from "../fields/InputFields";

export function SchemaRenderer({ node }: { node: SanitizedNode }) {
  return (
    <NodeErrorBoundary nodeId={node.id} nodeType={node.type}>
      <RenderNode node={node} />
    </NodeErrorBoundary>
  );
}

function RenderChildren({ node }: { node: SanitizedNode }) {
  return (
    <>
      {node.children.map((child) => (
        <SchemaRenderer key={child.id} node={child} />
      ))}
    </>
  );
}

function RenderNode({ node }: { node: SanitizedNode }) {
  const { type, props } = node;

  switch (type) {
    case "layout.stack":
      return (
        <LayoutStack gap={props.gap as string}>
          <RenderChildren node={node} />
        </LayoutStack>
      );

    case "layout.grid":
      return (
        <LayoutGrid columns={props.columns as number} gap={props.gap as string}>
          {node.children.map((child) => (
            <SchemaRenderer key={child.id} node={child} />
          ))}
        </LayoutGrid>
      );

    case "layout.tabs":
      return (
        <LayoutTabs tabLabels={(props.tabs as string[]) ?? []}>
          {node.children.map((child) => (
            <SchemaRenderer key={child.id} node={child} />
          ))}
        </LayoutTabs>
      );

    case "text.heading":
      return <Heading text={props.text as string} level={Number(props.level) || 2} />;

    case "text.body":
      return <BodyText text={props.text as string} />;

    case "button":
      return <ButtonBlock label={props.label as string} variant={(props.variant as string) ?? "primary"} />;

    case "form":
      return (
        <FormBlock node={node} title={props.title as string} submitLabel={props.submitLabel as string}>
          <RenderChildren node={node} />
        </FormBlock>
      );

    case "field.text":
      return (
        <TextField
          id={node.id}
          name={props.name as string}
          label={props.label as string}
          required={Boolean(props.required)}
          placeholder={props.placeholder as string | undefined}
          helpText={props.helpText as string | undefined}
        />
      );

    case "field.textarea":
      return (
        <TextareaField
          id={node.id}
          name={props.name as string}
          label={props.label as string}
          required={Boolean(props.required)}
          placeholder={props.placeholder as string | undefined}
          helpText={props.helpText as string | undefined}
        />
      );

    case "field.number":
      return (
        <NumberField
          id={node.id}
          name={props.name as string}
          label={props.label as string}
          required={Boolean(props.required)}
          placeholder={props.placeholder as string | undefined}
          helpText={props.helpText as string | undefined}
        />
      );

    case "field.date":
      return (
        <DateField
          id={node.id}
          name={props.name as string}
          label={props.label as string}
          required={Boolean(props.required)}
          helpText={props.helpText as string | undefined}
        />
      );

    case "field.checkbox":
      return (
        <CheckboxField
          id={node.id}
          name={props.name as string}
          label={props.label as string}
          helpText={props.helpText as string | undefined}
        />
      );

    case "field.select":
      return (
        <SelectField
          id={node.id}
          name={props.name as string}
          label={props.label as string}
          required={Boolean(props.required)}
          helpText={props.helpText as string | undefined}
          options={(props.options as FieldOption[]) ?? []}
        />
      );

    case "table":
      return (
        <TableBlock
          columns={(props.columns as TableColumn[]) ?? []}
          dataSource={props.dataSource as string}
          pageSize={Number(props.pageSize) || 5}
        />
      );

    case "dashboard":
      return (
        <DashboardBlock title={props.title as string}>
          <RenderChildren node={node} />
        </DashboardBlock>
      );

    case "card.stat":
      return (
        <StatCard
          label={props.label as string}
          dataSource={props.dataSource as string}
          format={(props.format as string) ?? "number"}
        />
      );

    case "chart.bar":
      return (
        <BarChart
          title={props.title as string}
          dataSource={props.dataSource as string}
          xKey={props.xKey as string}
          yKey={props.yKey as string}
        />
      );

    case "__unsupported__":
    default:
      return <UnsupportedFallback nodeId={node.id} originalType={node.originalType} />;
  }
}
