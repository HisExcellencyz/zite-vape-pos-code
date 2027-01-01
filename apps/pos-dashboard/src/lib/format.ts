/** Small copies of the logos, in the "brand" folder of the GitHub code repository. */
const FILES = 'https://cdn.jsdelivr.net/gh/HisExcellencyz/zite-vape-pos-code@4dab8e526ed4c853272f7efe2b2886eb3a9d298f/brand/';
export const LOGO_URL = FILES + 'sayari-wide.webp';
export const BADGE_URL = FILES + 'sayari-badge.webp';
/** The browser tab's icon, and the landing picture. */
export const ICON_URL = FILES + 'sayari-icon.png';
export const COVER_URL = FILES + 'sayari-cover.webp';

export const kes = (n: number) =>
  `KES ${n.toLocaleString('en-KE', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

export const qty = (n: number, unit?: string) =>
  `${Number(n.toFixed(3)).toLocaleString('en-KE')}${unit ? ` ${unit}` : ''}`;

export const BASE_UNITS = ['kg', 'g', 'piece', 'box', 'crate', 'sack', 'bunch', 'punnet', 'tray', 'litre'];

/** Short numbers for charts: 950, 35.8K, 8.6M. */
export const compact = (n: number) => {
  const a = Math.abs(n);
  const f = (v: number, d: number) => String(Number(v.toFixed(d)));
  return a >= 999950 ? `${f(n / 1e6, 1)}M` : a >= 1000 ? `${f(n / 1000, 1)}K` : f(n, 2);
};

const VULGAR: Record<string, number> = { 'Â¼': 0.25, 'Â½': 0.5, 'Â¾': 0.75, 'â…“': 1 / 3, 'â…”': 2 / 3, 'â…›': 0.125 };

/** Parses quantities typed as decimals or fractions: "0.75", "1/4", "1 1/2", "1Â½", "Â¾". NaN if invalid. */
export const parseQty = (raw: string | number | undefined | null): number => {
  if (typeof raw === 'number') return raw;
  let s = String(raw ?? '').trim().replace(',', '.');
  if (!s) return NaN;
  let extra = 0;
  const v = s.slice(-1);
  if (VULGAR[v] !== undefined) { extra = VULGAR[v]; s = s.slice(0, -1).trim(); if (!s) return extra; }
  const mixed = s.match(/^(\d+(?:\.\d+)?)\s+(\d+)\/(\d+)$/);
  if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]) + extra;
  const frac = s.match(/^(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
  if (frac) return Number(frac[2]) ? Number(frac[1]) / Number(frac[2]) + extra : NaN;
  return /^\d*\.?\d+$|^\d+\.$/.test(s) ? Number(s) + extra : NaN;
};

export const fmtDateTime = (iso: string) =>
  iso ? new Date(iso).toLocaleString('en-KE', { dateStyle: 'medium', timeStyle: 'short' }) : 'â€”';

export const fmtDate = (iso: string) =>
  iso ? new Date(iso).toLocaleDateString('en-KE', { dateStyle: 'medium' }) : 'â€”';

export const errMsg = (e: unknown) => {
  const err = e as { userFacingMessage?: string; message?: string };
  return err?.userFacingMessage || err?.message || 'Something went wrong';
};

export const AGING_LABEL: Record<string, string> = {
  '0-7': '0â€“7 days',
  '8-15': '8â€“15 days',
  '16-29': '16â€“29 days',
  '30+': '30+ days',
};

export const toDateStr = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
