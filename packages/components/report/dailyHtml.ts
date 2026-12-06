// Pure HTML builder for the day-by-day PDF reports used by every app. No imports, so it runs anywhere.

export type ReportSection = {
  title: string;
  columns: string[];
  /** Cells; numbers in columns listed in `numeric` are right-aligned. */
  rows: (string | number)[][];
  numeric?: number[];
  total?: string;
  /** Optional 0–1 share per row, drawn as a thin bar under the row's first cell. */
  bars?: number[];
  /** Half width: two half sections sit side by side. */
  half?: boolean;
  note?: string;
};
export type ReportDay = {
  date: string; // YYYY-MM-DD
  summary: { label: string; value: string; tone?: 'pos' | 'neg' }[];
  sections: ReportSection[];
};
export type ReportChapter = { title: string; intro?: string; tiles?: ReportDay['summary']; sections: ReportSection[] };

const esc = (s: unknown) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export const kes = (n: unknown) => {
  const v = Number(n);
  return `KES ${(Number.isFinite(v) ? v : 0).toLocaleString('en-KE', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
};

const longDate = (d: string) =>
  new Date(`${d}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export function renderDailyReportHtml(opts: {
  business: string; subtitle: string; from: string; to: string; days: ReportDay[];
  overall?: ReportDay['summary'];
  /** Period-wide chapters (inventory, riders, …) placed after the summary, before the daily pages. */
  chapters?: ReportChapter[];
  /** Short plain-language takeaways shown on the cover. */
  highlights?: string[];
  /** Per-day money in vs out, drawn as a bar chart on the cover. */
  trend?: { date: string; inflow: number; outflow: number }[];
  /** Profit & loss lines shown on the cover. */
  statement?: { label: string; value: string; strong?: boolean; tone?: 'pos' | 'neg' }[];
}) {
  const sectionHtml = (s: ReportSection) => `
    <div class="sec ${s.half ? 'half' : ''}">
    <h3>${esc(s.title)}</h3>
    ${s.note ? `<p class="note">${esc(s.note)}</p>` : ''}
    ${s.rows.length === 0 ? '<p class="empty">Nothing recorded</p>' : `<table>
      <thead><tr>${s.columns.map((c, i) => `<th class="${s.numeric?.includes(i) ? 'num' : ''}">${esc(c)}</th>`).join('')}</tr></thead>
      <tbody>${s.rows.map((r, ri) => `<tr>${r.map((c, i) => `<td class="${s.numeric?.includes(i) ? 'num' : ''}">${esc(c)}${i === 0 && s.bars ? `<div class="bar"><span style="width:${Math.round(Math.max(0, Math.min(1, s.bars[ri] || 0)) * 100)}%"></span></div>` : ''}</td>`).join('')}</tr>`).join('')}</tbody>
      ${s.total ? `<tfoot><tr><td colspan="${s.columns.length}" class="num">Total · ${esc(s.total)}</td></tr></tfoot>` : ''}
    </table>`}</div>`;
  const summaryHtml = (items: ReportDay['summary']) =>
    `<div class="tiles">${items.map(i => `<div class="tile ${i.tone || ''}"><div class="l">${esc(i.label)}</div><div class="v">${esc(i.value)}</div></div>`).join('')}</div>`;
  const grid = (secs: ReportSection[]) => `<div class="grid">${secs.map(sectionHtml).join('')}</div>`;

  const trendHtml = () => {
    const t = opts.trend || [];
    if (t.length < 2) return '';
    const max = Math.max(1, ...t.flatMap(x => [x.inflow, x.outflow]));
    const step = Math.ceil(t.length / 12);
    return `<div class="sec"><h3>Daily money in vs out</h3><p class="note"><span class="key in"></span> Money in (net sales + other income) &nbsp; <span class="key out"></span> Money out (expenses, purchases, charges)</p>
      <div class="chart">${t.map((x, i) => `<div class="col"><div class="pair"><span class="in" style="height:${Math.round((x.inflow / max) * 100)}%"></span><span class="out" style="height:${Math.round((x.outflow / max) * 100)}%"></span></div><div class="dl">${i % step === 0 ? esc(x.date.slice(5)) : ''}</div></div>`).join('')}</div></div>`;
  };
  const range = `${esc(longDate(opts.from))}${opts.from !== opts.to ? ` – ${esc(longDate(opts.to))}` : ''}`;
  const cover = opts.overall ? `
    <section class="page">
      <div class="kicker">Period summary</div>
      <h2>${range}</h2>
      <p class="sub">${opts.days.length} day${opts.days.length === 1 ? '' : 's'}</p>
      ${summaryHtml(opts.overall)}
      <div class="grid">
        ${opts.highlights?.length ? `<div class="sec half"><h3>Highlights</h3><ul class="hl">${opts.highlights.map(h => `<li>${esc(h)}</li>`).join('')}</ul></div>` : ''}
        ${opts.statement?.length ? `<div class="sec half"><h3>Profit &amp; loss</h3><table class="pl">${opts.statement.map(l => `<tr class="${l.strong ? 'strong' : ''} ${l.tone || ''}"><td>${esc(l.label)}</td><td class="num">${esc(l.value)}</td></tr>`).join('')}</table></div>` : ''}
      </div>
      ${trendHtml()}
      ${opts.chapters?.length ? `<div class="sec"><h3>In this report</h3><ol class="toc">${opts.chapters.map(c => `<li><b>${esc(c.title)}</b>${c.intro ? ` — ${esc(c.intro)}` : ''}</li>`).join('')}<li><b>Daily detail</b> — one page per day with every sale, expense and delivery.</li></ol></div>` : ''}
    </section>` : '';
  const chapters = (opts.chapters || []).map(c => `
    <section class="page">
      <div class="kicker">Period overview</div>
      <h2>${esc(c.title)}</h2>
      ${c.intro ? `<p class="sub">${esc(c.intro)}</p>` : ''}
      ${c.tiles?.length ? summaryHtml(c.tiles) : ''}
      ${grid(c.sections)}
    </section>`).join('');

  return `<!doctype html><html><head><meta charset="utf-8" /><style>
    @page { size: a4; margin: 12mm 12mm 14mm; }
    * { box-sizing: border-box; }
    body { font-family: -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif; color: #0f172a; font-size: 9pt; margin: 0; }
    header { background: #0f172a; color: #fff; border-radius: 10px; padding: 14px 16px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: flex-end; }
    header h1 { margin: 0; font-size: 17pt; letter-spacing: -.01em; }
    header p { margin: 3px 0 0; color: #94a3b8; font-size: 8.5pt; }
    header .badge { background: #0d9488; color: #fff; border-radius: 999px; padding: 3px 10px; font-size: 8pt; font-weight: 600; white-space: nowrap; }
    .page { page-break-after: always; } .page:last-child { page-break-after: auto; }
    .kicker { color: #0d9488; font-size: 7.5pt; font-weight: 700; text-transform: uppercase; letter-spacing: .12em; }
    h2 { font-size: 14pt; margin: 2px 0 2px; letter-spacing: -.01em; } .sub { color: #64748b; margin: 0 0 10px; }
    .tiles { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-bottom: 4px; }
    .tile { background: #f8fafc; border: 1px solid #e2e8f0; border-left: 3px solid #0d9488; border-radius: 6px; padding: 6px 8px; }
    .tile .l { font-size: 7pt; color: #64748b; text-transform: uppercase; letter-spacing: .04em; }
    .tile .v { font-weight: 700; font-size: 11pt; margin-top: 1px; }
    .tile.pos { border-left-color: #16a34a; } .tile.pos .v { color: #15803d; }
    .tile.neg { border-left-color: #dc2626; } .tile.neg .v { color: #b91c1c; }
    .grid { display: flex; flex-wrap: wrap; gap: 0 4%; }
    .sec { width: 100%; break-inside: avoid; page-break-inside: avoid; } .sec.half { width: 48%; }
    h3 { font-size: 8.5pt; margin: 14px 0 5px; text-transform: uppercase; letter-spacing: .06em; color: #0f172a; border-left: 3px solid #0d9488; padding-left: 6px; }
    .note { color: #64748b; margin: -2px 0 4px; font-size: 8pt; }
    table { width: 100%; border-collapse: collapse; font-variant-numeric: tabular-nums; }
    th { text-align: left; font-size: 7.5pt; color: #475569; text-transform: uppercase; letter-spacing: .03em; border-bottom: 1.5px solid #cbd5e1; padding: 4px 6px; }
    td { padding: 3.5px 6px; border-bottom: 1px solid #eef2f6; vertical-align: top; }
    tbody tr:nth-child(even) td { background: #f8fafc; }
    .num { text-align: right; white-space: nowrap; }
    tfoot td { font-weight: 700; border-top: 1.5px solid #cbd5e1; background: #f1f5f9; }
    .bar { height: 3px; background: #e2e8f0; border-radius: 2px; margin-top: 2px; } .bar span { display: block; height: 3px; background: #0d9488; border-radius: 2px; }
    .hl { margin: 0; padding-left: 14px; } .hl li { margin: 3px 0; line-height: 1.35; }
    .pl { font-size: 9pt; } .pl td { background: none !important; } .pl tr.strong td { font-weight: 700; border-top: 1.5px solid #cbd5e1; }
    .pl tr.pos td.num { color: #15803d; } .pl tr.neg td.num { color: #b91c1c; }
    .chart { display: flex; align-items: flex-end; gap: 2px; height: 120px; border-bottom: 1px solid #cbd5e1; padding-top: 4px; }
    .col { flex: 1; display: flex; flex-direction: column; align-items: center; height: 100%; }
    .pair { flex: 1; width: 100%; display: flex; align-items: flex-end; justify-content: center; gap: 1px; }
    .pair span { width: 42%; max-width: 10px; border-radius: 2px 2px 0 0; min-height: 1px; }
    .in, .key.in { background: #0d9488; } .out, .key.out { background: #f59e0b; }
    .key { display: inline-block; width: 8px; height: 8px; border-radius: 2px; vertical-align: middle; }
    .dl { font-size: 6.5pt; color: #64748b; height: 10px; margin-top: 2px; white-space: nowrap; }
    .toc { margin: 0; padding-left: 16px; } .toc li { margin: 3px 0; color: #475569; } .toc b { color: #0f172a; }
    .empty { color: #94a3b8; margin: 0; font-style: italic; }
  </style></head><body>
    <header><div><h1>${esc(opts.business)}</h1><p>${esc(opts.subtitle)}</p></div><span class="badge">${esc(opts.from)}${opts.from !== opts.to ? ` → ${esc(opts.to)}` : ''}</span></header>
    ${cover}
    ${chapters}
    ${opts.days.map(d => `<section class="page"><div class="kicker">Daily detail</div><h2>${esc(longDate(d.date))}</h2>${summaryHtml(d.summary)}${grid(d.sections)}</section>`).join('')}
  </body></html>`;
}

/** Every YYYY-MM-DD from `from` to `to`, inclusive (max 92 days). */
export function eachDay(from: string, to: string) {
  const out: string[] = [];
  let t = Date.parse(`${from}T00:00:00Z`);
  const end = Date.parse(`${to}T00:00:00Z`);
  while (t <= end && out.length < 92) { out.push(new Date(t).toISOString().slice(0, 10)); t += 86400000; }
  return out;
}
