"use client";
import React from "react";

export function DashboardBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <div className="w-1 h-4 rounded-full bg-gradient-to-b from-amber to-amber/30" />
        <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-widest font-mono">{title}</h2>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </div>
  );
}
