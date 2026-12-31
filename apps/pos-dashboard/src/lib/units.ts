// A product's units of measurement: the primary one (what stock is counted in) and up to two more.

export type UnitLevel = 'primary' | 'secondary' | 'tertiary';
export type MeasureUnit = { level: UnitLevel; name: string; /** How many primary units one holds. */ size: number };
type HasUnits = { baseUnit?: string; secondaryUnit?: string; secondarySize?: number; tertiaryUnit?: string; tertiarySize?: number };

export function productUnits(p: HasUnits): MeasureUnit[] {
  const list: MeasureUnit[] = [{ level: 'primary', name: p.baseUnit || 'kg', size: 1 }];
  if (p.secondaryUnit && Number(p.secondarySize) > 0) list.push({ level: 'secondary', name: p.secondaryUnit, size: Number(p.secondarySize) });
  if (p.tertiaryUnit && Number(p.tertiarySize) > 0) list.push({ level: 'tertiary', name: p.tertiaryUnit, size: Number(p.tertiarySize) });
  return list;
}

/** "37 kg" as "2 crate + 7 kg", largest unit first. Empty when the product has one unit only. */
export function inUnits(quantity: number, p: HasUnits): string {
  const units = productUnits(p).sort((a, b) => b.size - a.size);
  if (units.length < 2 || quantity <= 0) return '';
  let left = quantity;
  const parts: string[] = [];
  units.forEach((u, i) => {
    const last = i === units.length - 1;
    const n = last ? Math.round((left / u.size) * 100) / 100 : Math.floor(left / u.size + 1e-6);
    if (n > 0) { parts.push(`${n} ${u.name}`); left -= n * u.size; }
  });
  return parts.join(' + ');
}
