"use client";
import React, { useEffect, useState } from "react";
import { TableColumn } from "@/lib/schema/types";
import { fetchRows, DataSourceNotFoundError } from "@/lib/data/fetchDataSource";
import { SkeletonTable } from "../renderer/Skeleton";
import { DataErrorFallback, EmptyState } from "../renderer/Fallback";

const STATUS_COLORS: Record<string, string> = {
  active: "bg-teal-muted text-teal border-teal-dim",
  paid: "bg-teal-muted text-teal border-teal-dim",
  pending: "bg-amber-muted text-amber border-amber-dim",
  invited: "bg-amber-muted text-amber border-amber-dim",
  suspended: "bg-coral-muted text-coral border-coral-dim",
  refunded: "bg-coral-muted text-coral border-coral-dim",
};

function formatCell(value: unknown, type?: string): React.ReactNode {
  if (value === null || value === undefined) return <span className="text-text-tertiary">—</span>;
  if (type === "badge") {
    const str = String(value).toLowerCase();
    const cls = STATUS_COLORS[str] ?? "bg-surface-3 text-text-secondary border-border";
    return <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-mono capitalize ${cls}`}>{str}</span>;
  }
  if (type === "number" && typeof value === "number") return <span className="tabular-nums">{value.toLocaleString()}</span>;
  return String(value);
}

export function TableBlock({ columns, dataSource, pageSize }: { columns: TableColumn[]; dataSource: string; pageSize: number }) {
  const [status, setStatus] = useState<"loading"|"error"|"ready">("loading");
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [page, setPage] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    fetchRows(dataSource)
      .then(data => { if (!cancelled) { setRows(data); setStatus("ready"); } })
      .catch(err => { if (!cancelled) { setErrorMessage(err instanceof DataSourceNotFoundError ? err.message : "unexpected error"); setStatus("error"); } });
    return () => { cancelled = true; };
  }, [dataSource]);

  if (columns.length === 0) return <EmptyState label="no columns configured" />;
  if (status === "loading") return <SkeletonTable cols={columns.length} rows={Math.min(pageSize, 4)} />;
  if (status === "error") return <DataErrorFallback message={errorMessage} />;
  if (rows.length === 0) return <EmptyState label="no rows returned" />;

  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const visible = rows.slice(page * pageSize, page * pageSize + pageSize);

  return (
    <div className="flex flex-col gap-2 animate-fade-in">
      <div className="rounded-md border border-border overflow-x-auto">
        <table className="w-full min-w-[400px] border-collapse text-sm">
          <thead>
            <tr className="bg-surface-2 border-b border-border">
              {columns.map(col => (
                <th key={col.key} className="px-3.5 py-2.5 text-left text-[10px] font-mono font-semibold uppercase tracking-widest text-text-tertiary whitespace-nowrap">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((row, i) => (
              <tr key={i} className="border-b border-border last:border-0 hover:bg-surface-2 transition-colors">
                {columns.map(col => (
                  <td key={col.key} className="px-3.5 py-2.5 text-sm text-text-primary">
                    {col.key in row ? formatCell(row[col.key], col.type) : <span className="text-text-tertiary">—</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-[11px] font-mono text-text-tertiary">
          <span>Showing {page * pageSize + 1}–{Math.min((page + 1) * pageSize, rows.length)} of {rows.length}</span>
          <div className="flex gap-1">
            <button disabled={page === 0} onClick={() => setPage(p => p - 1)}
              className="px-2.5 py-1 rounded border border-border disabled:opacity-30 hover:border-amber hover:text-text-primary transition-all">←</button>
            <button disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}
              className="px-2.5 py-1 rounded border border-border disabled:opacity-30 hover:border-amber hover:text-text-primary transition-all">→</button>
          </div>
        </div>
      )}
    </div>
  );
}
