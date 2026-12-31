import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { Plus, Search, Truck, ArrowUpDown, AlertTriangle } from 'lucide-react';
import { getCatalog, type GetCatalogOutputType } from '../functions/getCatalog.functions';
import { importProducts } from '../functions/importProducts.functions';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Badge } from '@project/components/ui/badge';
import { Skeleton } from '@project/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@project/components/ui/table';
import { cn } from '@project/components/lib/utils';
import { toast } from 'sonner';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { catalogQuery } from '../lib/queries';
import { ActionButton, PageHeader, EmptyState, RowCard, SortChips } from '../components/Common';
import { InventoryIcon } from '../components/AppIcons';
import { inUnits } from '../lib/units';
import { useAccess } from '../lib/access';
import ProductDialog from '../components/ProductDialog';
import ProductSheet from '../components/ProductSheet';

import { kes, qty, errMsg, parseQty } from '../lib/format';
import ImportExport from '../components/ImportExport';
import ViewToggle, { ProductThumb } from '../components/ViewToggle';
import { useViewMode } from '../lib/prefs';

// Units column: "Name=base quantity@price; …" — base quantity may be a decimal or fraction (Quarter-Box=1/4@450).
// Opening Stock / Cost per Base Unit are applied only when the product is new (later deliveries go through Purchases).
// Secondary / Tertiary Size = how many base units one holds.
const HEADERS = ['Product Name', 'SKU', 'Category', 'Base Unit', 'Secondary Unit', 'Secondary Size', 'Tertiary Unit', 'Tertiary Size', 'Reorder Threshold', 'Image URL', 'Units', 'Opening Stock', 'Cost per Base Unit'];
const fmtUnits = (p: Product) => p.units.map((u) => `${u.unitName}=${u.baseMultiplier}@${u.sellingPrice}`).join('; ');
const parseUnits = (s: string) => s.split(';').map((x) => x.trim()).filter(Boolean).map((x) => {
  const m = x.match(/^(.+?)=([^@]+)@\s*([\d.,]+)$/);
  const base = m ? parseQty(m[2]) : NaN;
  return m && base > 0 ? { unitName: m[1].trim(), baseMultiplier: base, sellingPrice: Number(m[3].replace(',', '')) } : null;
}).filter((u): u is { unitName: string; baseMultiplier: number; sellingPrice: number } => !!u);

type Product = GetCatalogOutputType['products'][0];
type SortKey = 'productName' | 'sku' | 'category' | 'currentStock' | 'costPrice' | 'reorderThreshold';
const PAGE = 20;

export default function Inventory() {
  const navigate = useNavigate();
  const productId = useSearch({ from: '/_app/inventory' }).product;
  const setParams = (search: { product?: string }) => navigate({ to: '/inventory', search });
  const queryClient = useQueryClient();
  const query = useQuery(catalogQuery);
  const products = query.data?.products ?? null;
  useEffect(() => { if (query.error) toast.error(errMsg(query.error)); }, [query.error]);
  const [search, setSearch] = useState('');
  const [lowOnly, setLowOnly] = useState(false);
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'productName', dir: 1 });
  const [page, setPage] = useState(0);
  const [adding, setAdding] = useState(false);
  const { can } = useAccess();
  const [view, setView] = useViewMode('inventory', 'list');

  const load = () => { queryClient.invalidateQueries(); };

  const rows = useMemo(() => {
    const s = search.toLowerCase();
    return (products ?? [])
      .filter((p) => (!lowOnly || p.lowStock) && (p.productName.toLowerCase().includes(s) || p.sku.toLowerCase().includes(s)))
      .sort((a, b) => (a[sort.key] > b[sort.key] ? 1 : a[sort.key] < b[sort.key] ? -1 : 0) * sort.dir);
  }, [products, search, lowOnly, sort]);
  const pageRows = rows.slice(page * PAGE, page * PAGE + PAGE);
  const selected = products?.find((p) => p.id === productId) ?? null;

  const Th = ({ k, children }: { k: SortKey; children: string }) => (
    <TableHead><button className="flex items-center gap-1" onClick={() => setSort((s) => ({ key: k, dir: s.key === k ? (-s.dir as 1 | -1) : 1 }))}>{children}<ArrowUpDown className="h-3 w-3" /></button></TableHead>
  );

  return (
    <div>
      <PageHeader icon={InventoryIcon} title="Inventory" subtitle="Products, units, batches and stock levels"
        actions={<>
          <ImportExport entity="Products" headers={HEADERS}
            example={[
              ['Oranges', 'FR-ORA', 'Fruits', 'kg', 'crate', 30, 'sack', 90, 50, '', 'Box=15@1800; Half-Box=7.5@950; Kg=1@130; Half-Kg=1/2@70; Quarter-Kg=0.25@35; Piece=0.2@30', 120, 85],
              ['Mangoes (Apple)', 'FR-MAN', 'Fruits', 'box', '', '', '', '', 3, '', 'Box=1@2500; Half-Box=1/2@1300; Quarter-Box=1/4@650; Kg=0.05@130; Piece=1/40@70', 10.5, 1800],
              ['Avocado (Hass)', 'FR-AVO', 'Fruits', 'piece', 'box', 90, '', '', 60, '', 'Box=90@2200; Kg=4@120; Piece=1@30', 200, 18],
            ]}
            getRows={() => (products ?? []).map((p) => [p.productName, p.sku, p.category, p.baseUnit, p.secondaryUnit, p.secondarySize || '', p.tertiaryUnit, p.tertiarySize || '', p.reorderThreshold, p.imageUrl, fmtUnits(p), p.currentStock, p.costPrice])}
            onImport={async (rows) => {
              const r = await importProducts({ data: { rows: rows.map((x) => ({
                productName: x['product name'] ?? '', sku: x['sku'] ?? '', category: x['category'] ?? 'Other', baseUnit: (x['base unit'] ?? 'kg').toLowerCase(),
                reorderThreshold: parseQty(x['reorder threshold']) || 0, imageUrl: x['image url'] ?? '', units: parseUnits(x['units'] ?? ''),
                secondaryUnit: x['secondary unit'], secondarySize: parseQty(x['secondary size']) || undefined, tertiaryUnit: x['tertiary unit'], tertiarySize: parseQty(x['tertiary size']) || undefined,
                openingStock: parseQty(x['opening stock'] ?? x['current stock']) || 0, costPerBaseUnit: Number(x['cost per base unit']) || 0,
              })) } });
              load();
              return `${r.created} added, ${r.updated} updated${r.skipped ? `, ${r.skipped} skipped` : ''}. Opening stock was added for new products only.`;
            }} />
          {can('purchases') && <ActionButton icon={Truck} label="Purchases" variant="outline" onClick={() => navigate({ to: '/purchases' })} />}
          <ActionButton icon={Plus} label="Add Product" short="Add" onClick={() => setAdding(true)} />
        </>} />
      <div className="mb-3 flex gap-2">
        <div className="relative min-w-0 flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search products…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} />
        </div>
        <ActionButton icon={AlertTriangle} label="Low stock only" short="Low stock" aria-pressed={lowOnly} variant={lowOnly ? 'default' : 'outline'} onClick={() => { setLowOnly(!lowOnly); setPage(0); }} />
        <ViewToggle mode={view} onChange={setView} />
      </div>
      <SortChips className={cn('mb-3', view === 'list' && 'md:hidden')} sort={sort} onChange={setSort} options={[['productName', 'Name'], ['currentStock', 'Stock'], ['costPrice', 'Cost'], ['category', 'Category']]} />
      {view === 'grid' && products && rows.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {pageRows.map((p) => (
            <button key={p.id} onClick={() => setParams({ product: p.id })} className="overflow-hidden rounded-xl border bg-card text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <ProductThumb url={p.imageUrl} name={p.productName} className="aspect-[3/2] w-full rounded-none text-4xl" />
              <div className="space-y-1 p-3">
                <div className="flex items-start justify-between gap-2"><p className="font-bold leading-tight">{p.productName}</p>{p.lowStock ? <Badge className="bg-accent text-accent-foreground">Low</Badge> : <Badge variant="secondary">OK</Badge>}</div>
                <p className="text-xs text-muted-foreground">{p.sku} · {p.category}</p>
                <p className="text-sm font-semibold">{qty(p.currentStock, p.baseUnit)}</p>
                {inUnits(p.currentStock, p) && <p className="text-xs text-muted-foreground">{inUnits(p.currentStock, p)}</p>}
              </div>
            </button>
          ))}
        </div>
      ) : (
      <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
        {!products ? <div className="space-y-2 p-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-10" />)}</div> : rows.length === 0 ? (
          <EmptyState icon={<InventoryIcon className="h-8 w-8" />} title="No products found" text="Add your first product to start tracking stock." />
        ) : (<>
          <div className="divide-y md:hidden">
            {pageRows.map((p) => (
              <RowCard key={p.id} onClick={() => setParams({ product: p.id })} lead={<ProductThumb url={p.imageUrl} name={p.productName} className="h-12 w-12 shrink-0 text-lg" />}
                title={p.productName} sub={`${kes(p.costPrice)}/${p.baseUnit} · ${p.batches.length} batch${p.batches.length === 1 ? '' : 'es'}`}
                value={qty(p.currentStock, p.baseUnit)} note={p.lowStock ? <span className="font-bold text-warn">Low stock</span> : inUnits(p.currentStock, p)} />
            ))}
          </div>
          <Table className="hidden md:table">
            <TableHeader><TableRow>
              <Th k="productName">Product</Th><Th k="sku">SKU</Th><Th k="category">Category</Th><Th k="currentStock">Stock</Th>
              <Th k="costPrice">Cost / base unit</Th><Th k="reorderThreshold">Reorder at</Th><TableHead>Status</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {pageRows.map((p) => (
                <TableRow key={p.id} className="cursor-pointer" onClick={() => setParams({ product: p.id })}>
                  <TableCell className="font-semibold"><span className="flex items-center gap-2"><ProductThumb url={p.imageUrl} name={p.productName} className="h-8 w-8 shrink-0 text-sm" />{p.productName}{!p.active && <span className="ml-2 text-xs text-muted-foreground">(inactive)</span>}</span></TableCell>
                  <TableCell className="font-mono text-xs">{p.sku}</TableCell>
                  <TableCell>{p.category}</TableCell>
                  <TableCell className="font-semibold">{qty(p.currentStock, p.baseUnit)}{inUnits(p.currentStock, p) && <span className="block text-xs font-normal text-muted-foreground">{inUnits(p.currentStock, p)}</span>}</TableCell>
                  <TableCell>{kes(p.costPrice)}</TableCell>
                  <TableCell>{qty(p.reorderThreshold, p.baseUnit)}</TableCell>
                  <TableCell>{p.lowStock ? <Badge className="bg-accent text-accent-foreground">Low</Badge> : <Badge variant="secondary">OK</Badge>}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </>)}
      </div>
      )}
      {rows.length > PAGE && (
        <div className="mt-3 flex items-center justify-end gap-2 text-sm">
          <span className="text-muted-foreground">Page {page + 1} of {Math.ceil(rows.length / PAGE)}</span>
          <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</Button>
          <Button size="sm" variant="outline" disabled={(page + 1) * PAGE >= rows.length} onClick={() => setPage(page + 1)}>Next</Button>
        </div>
      )}
      <ProductDialog open={adding} onClose={() => setAdding(false)} onSaved={load} />

      <ProductSheet product={selected} onClose={() => setParams({})} onChanged={load} />
    </div>
  );
}
