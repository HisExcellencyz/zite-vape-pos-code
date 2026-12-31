/** Short numbers for charts: 950, 13.46, 35.8K, 8.6M. */
export function compact(n: number): string {
  const a = Math.abs(n);
  const cut = (v: number, digits: number) => String(Number(v.toFixed(digits)));
  if (a >= 999_950) return `${cut(n / 1e6, 1)}M`;
  if (a >= 1000) return `${cut(n / 1000, 1)}K`;
  return cut(n, 2);
}
