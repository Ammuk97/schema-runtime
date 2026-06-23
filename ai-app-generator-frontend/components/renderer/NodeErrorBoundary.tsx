"use client";
import React from "react";

interface Props { nodeId: string; nodeType: string; children: React.ReactNode; }
interface State { hasError: boolean; message: string; }

export class NodeErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) { super(props); this.state = { hasError: false, message: "" }; }
  static getDerivedStateFromError(error: unknown): State {
    return { hasError: true, message: error instanceof Error ? error.message : "Unknown render error" };
  }
  componentDidCatch(error: unknown) { console.error(`[NodeErrorBoundary] ${this.props.nodeType} (${this.props.nodeId}) threw:`, error); }
  render() {
    if (this.state.hasError) return (
      <div role="alert" className="flex items-center gap-2 rounded border border-coral-dim bg-coral-muted px-3 py-2 text-xs font-mono text-coral">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><circle cx="6" cy="6" r="5.3" stroke="currentColor" strokeWidth="1.2" fill="none"/><path d="M6 3.5v3M6 8v.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>
        render failed · {this.props.nodeType} ({this.props.nodeId}) · {this.state.message}
      </div>
    );
    return this.props.children;
  }
}
