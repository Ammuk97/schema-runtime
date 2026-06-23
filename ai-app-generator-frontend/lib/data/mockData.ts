/**
 * lib/data/mockData.ts
 *
 * Stand-in for the "dynamic API generation" / database layer described
 * in the backend track. The frontend doesn't know or care whether
 * `dataSource` resolves to this in-memory map or a real REST endpoint —
 * see fetchDataSource.ts for the seam where that would be swapped.
 */

export const MOCK_DATASETS: Record<string, Record<string, unknown>[]> = {
  users: [
    { id: "u1", name: "Asha Patel", role: "Admin", status: "active", joined: "2024-01-12" },
    { id: "u2", name: "Liam Chen", role: "Editor", status: "active", joined: "2024-02-03" },
    { id: "u3", name: "Mara Silva", role: "Viewer", status: "invited", joined: "2024-03-19" },
    { id: "u4", name: "Tom Okafor", role: "Editor", status: "suspended", joined: "2024-04-02" },
    { id: "u5", name: "Priya Nair", role: "Admin", status: "active", joined: "2024-05-27" },
    { id: "u6", name: "Diego Ruiz", role: "Viewer", status: "active", joined: "2024-06-11" },
    { id: "u7", name: "Yuki Tanaka", role: "Editor", status: "invited", joined: "2024-07-08" },
  ],
  orders: [
    { id: "o1001", customer: "Northwind Co.", amount: 4820, status: "paid", placed: "2026-05-01" },
    { id: "o1002", customer: "Acme Retail", amount: 1290, status: "pending", placed: "2026-05-03" },
    { id: "o1003", customer: "Globex", amount: 9650, status: "paid", placed: "2026-05-04" },
    { id: "o1004", customer: "Initech", amount: 540, status: "refunded", placed: "2026-05-06" },
    { id: "o1005", customer: "Umbrella Labs", amount: 2310, status: "paid", placed: "2026-05-09" },
  ],
  "revenue.monthly": [
    { month: "Jan", revenue: 18200 },
    { month: "Feb", revenue: 21100 },
    { month: "Mar", revenue: 19800 },
    { month: "Apr", revenue: 24600 },
    { month: "May", revenue: 27950 },
    { month: "Jun", revenue: 26300 },
  ],
  "signups.weekly": [
    { week: "W1", signups: 120 },
    { week: "W2", signups: 145 },
    { week: "W3", signups: 98 },
    { week: "W4", signups: 162 },
  ],
};

/** Single-value metrics used by card.stat nodes. */
export const MOCK_METRICS: Record<string, number> = {
  "metrics.activeUsers": 1284,
  "metrics.mrr": 27950,
  "metrics.churnRate": 2.3,
  "metrics.openOrders": 2,
};
