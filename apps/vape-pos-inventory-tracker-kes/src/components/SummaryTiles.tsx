// The first tile takes the section's own colour; the rest take turns.
const COLOURS = ['tile-mango', 'tile-mint', 'tile-blush', 'tile-sky'];

export interface Tile { label: string; value: string; sub?: string }

/**
 * Compact summary tiles: a label, a value and an optional small detail. Tiles share the
 * row evenly, so 3, 4 or 5 tiles all fit. The first is the page's main figure and stands out.
 */
export default function SummaryTiles({ items }: { items: Tile[]; small?: boolean }) {
  return (
    <div className="tiles grid gap-2 [grid-template-columns:repeat(auto-fit,minmax(11rem,1fr))]">
      {items.map((it, i) => (
        <div key={it.label} className={i === 0 ? 'stat-tile tile tile-cellar' : `stat-tile tile tile-bright ${COLOURS[(i - 1) % 4]}`}>
          <p className="stat-label">{it.label}</p>
          <p className="stat-value" title={it.value}>{it.value}</p>
          {it.sub && <p className="stat-sub">{it.sub}</p>}
        </div>
      ))}
    </div>
  );
}
