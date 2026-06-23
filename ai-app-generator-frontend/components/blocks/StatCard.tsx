"use client";
import React, { useEffect, useState } from "react";
import { fetchMetric, DataSourceNotFoundError } from "@/lib/data/fetchDataSource";
import { SkeletonStat } from "../renderer/Skeleton";
import { DataErrorFallback } from "../renderer/Fallback";

function formatValue(value: number, format: string): string {
  if (format === "currency") return `$${value.toLocaleString()}`;
  if (format === "percent") return `${value}%`;
  return value.toLocaleString();
}

export function StatCard({ label, dataSource, format }: { label: string; dataSource: string; format: string }) {
  const [status, setStatus] = useState<"loading"|"error"|"ready">("loading");
  const [value, setValue] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    fetchMetric(dataSource)
      .then(v => { if (!cancelled) { setValue(v); setStatus("ready"); } })
      .catch(err => { if (!cancelled) { setErrorMessage(err instanceof DataSourceNotFoundError ? err.message : "unexpected error"); setStatus("error"); } });
    return () => { cancelled = true; };
  }, [dataSource]);

  if (status === "loading") return <SkeletonStat />;
  if (status === "error") return <DataErrorFallback message={errorMessage} />;

  return (
    <div className="data-card p-4 flex flex-col gap-2 animate-fade-in">
      <p className="text-[11px] font-mono uppercase tracking-widest text-text-tertiary">{label}</p>
      <p className="text-2xl font-bold text-text-primary tabular-nums">{formatValue(value, format)}</p>
      <div className="mt-1 h-0.5 w-8 rounded-full bg-amber/60" />
    </div>
  );
}
