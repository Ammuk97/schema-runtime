/**
 * lib/data/fetchDataSource.ts
 *
 * Every block that needs data (table, chart.bar, card.stat) calls
 * through here rather than reading MOCK_DATASETS directly. That's the
 * seam: swap this one function for a real `fetch('/api/...')` call and
 * every block keeps working unchanged, because they already render
 * loading/empty/error states driven by this same async shape.
 */

import { MOCK_DATASETS, MOCK_METRICS } from "./mockData";

export class DataSourceNotFoundError extends Error {
  constructor(public readonly key: string) {
    super(`No dataset registered for dataSource "${key}"`);
    this.name = "DataSourceNotFoundError";
  }
}

function randomLatency(): number {
  return 350 + Math.random() * 550;
}

export async function fetchRows(dataSource: string): Promise<Record<string, unknown>[]> {
  await new Promise((resolve) => setTimeout(resolve, randomLatency()));
  const rows = MOCK_DATASETS[dataSource];
  if (!rows) throw new DataSourceNotFoundError(dataSource);
  return rows;
}

export async function fetchMetric(dataSource: string): Promise<number> {
  await new Promise((resolve) => setTimeout(resolve, randomLatency()));
  const value = MOCK_METRICS[dataSource];
  if (value === undefined) throw new DataSourceNotFoundError(dataSource);
  return value;
}
