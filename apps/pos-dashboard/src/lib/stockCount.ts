import type { CatalogProduct } from '../functions/getCatalog.functions';
import { hasMixedCosts, splitCount } from './batchMath';
import { parseQty } from './format';
import { productUnits, type UnitLevel } from './units';

/** What someone has typed for one product. The batches are kept as they were when counting began, so later sales still count. */
export type CountEntry = { units: Partial<Record<UnitLevel, string>>; left: Record<string, string>; batches: { id: string; remaining: number; cost: number; batchNumber: number }[] };

const r3 = (n: number) => Math.round(n * 1000) / 1000;

export const startEntry = (p: CatalogProduct): CountEntry => ({ units: {}, left: {}, batches: p.batches.map(({ id, remaining, cost, batchNumber }) => ({ id, remaining, cost, batchNumber })) });

/** The total typed across the product's units, in primary units. null = nothing typed, NaN = not a number. */
export function typedTotal(e: CountEntry, p: CatalogProduct): number | null {
  let total: number | null = null;
  for (const u of productUnits(p)) {
    const s = e.units[u.level]?.trim();
    if (s) total = (total ?? 0) + parseQty(s) * u.size;
  }
  return total === null ? null : r3(total);
}

/** Typing a total fills in the batches, newest first. The user can then correct each batch. */
export function withUnits(e: CountEntry, p: CatalogProduct, level: UnitLevel, value: string): CountEntry {
  const next = { ...e, units: { ...e.units, [level]: value } };
  const total = typedTotal(next, p);
  const split = total !== null && Number.isFinite(total) ? splitCount(next.batches, total) : {};
  return { ...next, left: Object.fromEntries(Object.entries(split).map(([id, n]) => [id, String(n)])) };
}

export type CountResult = { counted: number; expectedValue: number; countedValue: number; error: string; batches: { batchId: string; expected: number; counted: number }[]; found: number };

/** Checks one product's count and works out its value. null while nothing has been typed. */
export function readEntry(e: CountEntry | undefined, p: CatalogProduct): CountResult | null {
  if (!e) return null;
  const typed = typedTotal(e, p);
  const filled = e.batches.filter((b) => (e.left[b.id] ?? '').trim() !== '');
  if (typed === null && !filled.length) return null;
  const expectedValue = e.batches.reduce((a, b) => a + b.remaining * b.cost, 0);
  const bad = (error: string): CountResult => ({ counted: 0, expectedValue, countedValue: expectedValue, error, batches: [], found: 0 });
  if (typed !== null && !Number.isFinite(typed)) return bad('Enter numbers like 12, 2.5 or 1/2');
  if (!e.batches.length) {
    const found = typed ?? 0;
    return { counted: found, expectedValue: 0, countedValue: found * p.costPrice, error: '', batches: [], found };
  }
  if (filled.length < e.batches.length) return bad('Enter what is left of every batch (0 if none)');
  const batches = e.batches.map((b) => ({ batchId: b.id, expected: b.remaining, counted: r3(parseQty(e.left[b.id])) }));
  if (batches.some((b) => !Number.isFinite(b.counted))) return bad('Enter numbers like 12, 2.5 or 1/2');
  const counted = r3(batches.reduce((a, b) => a + b.counted, 0));
  if (typed !== null && hasMixedCosts(e.batches) && Math.abs(counted - typed) > 0.002) return bad(`The batches add up to ${counted}, but you counted ${typed}`);
  const countedValue = batches.reduce((a, b, i) => a + b.counted * e.batches[i].cost, 0);
  return { counted, expectedValue, countedValue, error: '', batches, found: 0 };
}
