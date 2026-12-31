import { kes } from './format';

/** One product of a stock check: what the app expected, what was counted, and the difference in quantity and at cost price. */
export type VarianceRow = { id: string; product: string; unit: string; expected: number; counted: number; variance: number; pct: number; value: number };

const r3 = (n: number) => Math.round(n * 1000) / 1000;
export const signedKes = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${kes(Math.abs(n))}`;

/** Adds a count's batches up into one row per product. */
export function varianceRows(lines: { product: string; unit: string; cost: number; expected: number; counted: number }[]): VarianceRow[] {
  const by = new Map<string, VarianceRow>();
  for (const l of lines) {
    const r = by.get(l.product) ?? { id: l.product, product: l.product, unit: l.unit, expected: 0, counted: 0, variance: 0, pct: 0, value: 0 };
    r.expected += l.expected; r.counted += l.counted; r.value += (l.counted - l.expected) * l.cost;
    by.set(l.product, r);
  }
  return [...by.values()].map((r) => {
    const variance = r3(r.counted - r.expected);
    return { ...r, expected: r3(r.expected), counted: r3(r.counted), variance, pct: r.expected ? (variance / r.expected) * 100 : 0, value: Math.round(r.value * 100) / 100 };
  });
}
