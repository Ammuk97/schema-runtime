"use client";
import React, { useEffect, useState } from "react";
import { fetchRows, DataSourceNotFoundError } from "@/lib/data/fetchDataSource";
import { SkeletonChart } from "../renderer/Skeleton";
import { DataErrorFallback, EmptyState } from "../renderer/Fallback";

export function BarChart({ title, dataSource, xKey, yKey }: { title: string; dataSource: string; xKey: string; yKey: string }) {
  const [status, setStatus] = useState<"loading"|"error"|"ready">("loading");
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    fetchRows(dataSource)
      .then(data => { if (!cancelled) { setRows(data); setStatus("ready"); } })
      .catch(err => { if (!cancelled) { setErrorMessage(err instanceof DataSourceNotFoundError ? err.message : "unexpected error"); setStatus("error"); } });
    return () => { cancelled = true; };
  }, [dataSource]);

  if (!xKey || !yKey) return <EmptyState label="chart missing xKey/yKey" />;
  if (status === "loading") return <SkeletonChart />;
  if (status === "error") return <DataErrorFallback message={errorMessage} />;

  const points = rows.map(r => ({ x: String(r[xKey] ?? "?"), y: Number(r[yKey]) })).filter(p => !isNaN(p.y));
  if (!points.length) return <EmptyState label={`no numeric values for "${yKey}"`} />;
  const max = Math.max(...points.map(p => p.y));

  return (
    <div className="data-card p-4 animate-fade-in col-span-full sm:col-span-1">
      <p className="text-[11px] font-mono uppercase tracking-widest text-text-tertiary mb-4">{title}</p>
      <div className="flex items-end gap-2 h-36">
        {points.map((p, i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-2 group">
            <div className="relative w-full flex items-end" style={{ height: 120 }}>
              <div
                className="w-full rounded-sm transition-all duration-700 bg-gradient-to-t from-amber to-amber-bright/60 group-hover:from-amber-bright group-hover:to-amber-bright"
                style={{ height: `${max > 0 ? (p.y / max) * 100 : 0}%`, minHeight: 2 }}
                title={`${p.x}: ${p.y}`}
              />
            </div>
            <span className="text-[9px] font-mono text-text-tertiary">{p.x}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-end text-[10px] font-mono text-text-tertiary gap-1">
        <div className="w-3 h-2 rounded-sm bg-amber/60" /> {yKey}
      </div>
    </div>
  );
}
