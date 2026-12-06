/** Per-outlet brand colours: hex <-> HSL triples, applying them to the theme, and picking them from a logo. */

export function hexToHsl(hex: string): string | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return `${Math.round(h)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

const VARS: Record<'primary' | 'accent', string[]> = {
  primary: ['--primary', '--ring', '--sidebar-primary', '--glow', '--chart-1'],
  accent: ['--accent', '--chart-2'],
};

/** Applies an outlet's colours on <html>; empty values fall back to the default theme. */
export function applyOutletColors(primary?: string, accent?: string) {
  const root = document.documentElement.style;
  const set = (keys: string[], hex?: string) => {
    const hsl = hex ? hexToHsl(hex) : null;
    keys.forEach(k => (hsl ? root.setProperty(k, hsl) : root.removeProperty(k)));
  };
  set(VARS.primary, primary);
  set(VARS.accent, accent);
}

const toHex = (r: number, g: number, b: number) => '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');

/** Reads the two most prominent vivid colours from a logo image. */
export function extractLogoColors(url: string): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onerror = () => reject(new Error('Could not load the logo'));
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = c.height = 64;
        const ctx = c.getContext('2d')!;
        ctx.drawImage(img, 0, 0, 64, 64);
        const data = ctx.getImageData(0, 0, 64, 64).data;
        const buckets = new Map<string, { n: number; r: number; g: number; b: number }>();
        for (let i = 0; i < data.length; i += 4) {
          const [r, g, b, a] = [data[i], data[i + 1], data[i + 2], data[i + 3]];
          if (a < 128) continue;
          const max = Math.max(r, g, b), min = Math.min(r, g, b);
          if (max - min < 50 || max < 60 || min > 220) continue; // skip greys, black, white
          const key = `${r >> 5}-${g >> 5}-${b >> 5}`;
          const e = buckets.get(key) || { n: 0, r: 0, g: 0, b: 0 };
          e.n++; e.r += r; e.g += g; e.b += b;
          buckets.set(key, e);
        }
        const top = [...buckets.values()].sort((a, b) => b.n - a.n);
        const picks: string[] = [];
        const hues: number[] = [];
        for (const e of top) {
          const hex = toHex(Math.round(e.r / e.n), Math.round(e.g / e.n), Math.round(e.b / e.n));
          const hue = Number(hexToHsl(hex)!.split(' ')[0]);
          if (hues.some(h => Math.min(Math.abs(h - hue), 360 - Math.abs(h - hue)) < 30)) continue;
          picks.push(hex); hues.push(hue);
          if (picks.length === 2) break;
        }
        if (!picks.length) reject(new Error('No strong colours found in the logo'));
        else resolve(picks);
      } catch {
        reject(new Error('This logo host blocks colour reading — upload the logo instead'));
      }
    };
    img.src = url;
  });
}
