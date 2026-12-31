// Pure batch arithmetic (no database), shared by the server functions and the Stock Check page.

const r3 = (n: number) => Math.round(n * 1000) / 1000;
const EPS = 0.0005;

/** An in-stock batch, oldest first in every list below. */
export type BatchQty = { id: string; remaining: number; cost: number };

/** Uses up the oldest batches first. Returns the cost of what was taken and what is left in each batch touched. */
export function planTake(batches: BatchQty[], quantity: number) {
  let left = quantity, cost = 0;
  const changes: { id: string; remaining: number }[] = [];
  for (const b of batches) {
    if (left <= EPS) break;
    const used = Math.min(b.remaining, left);
    if (used <= 0) continue;
    left -= used;
    cost += used * b.cost;
    changes.push({ id: b.id, remaining: r3(b.remaining - used) });
  }
  return { cost: Math.round(cost * 100) / 100, changes, short: left > EPS ? r3(left) : 0 };
}

/** Shares one counted total between batches: older stock sells first, so what is left belongs to the newest batches. */
export function splitCount(batches: BatchQty[], total: number): Record<string, number> {
  const out: Record<string, number> = {};
  let left = Math.max(0, total);
  for (const b of [...batches].reverse()) {
    const q = Math.min(b.remaining, left);
    out[b.id] = r3(q);
    left -= q;
  }
  const newest = batches[batches.length - 1];
  if (newest && left > EPS) out[newest.id] = r3(out[newest.id] + left);
  return out;
}

/** Keeps sales made while someone was counting: the count moves by whatever the batch changed since the sheet opened. */
export const settleCount = (counted: number, expected: number, current: number) => r3(Math.max(0, counted + current - expected));

export const stockValue = (batches: BatchQty[]) => Math.round(batches.reduce((a, b) => a + b.remaining * b.cost, 0) * 100) / 100;

/** Batches bought at different costs have to be counted one by one. */
export const hasMixedCosts = (batches: BatchQty[]) => new Set(batches.map((b) => b.cost.toFixed(4))).size > 1;
