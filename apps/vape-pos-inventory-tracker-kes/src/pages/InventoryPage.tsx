import { useState, useEffect } from 'react';
import { useBranch } from '../hooks/useBranch';
import { keyOf, peek, remember } from '../lib/listCache';
import { getProducts } from '../functions/getProducts.functions';
import { getCategories } from '../functions/getCategories.functions';
import { saveProduct } from '../functions/saveProduct.functions';
import { deleteRecord } from '../functions/deleteRecord.functions';
import { exportCsv } from '../functions/exportCsv.functions';
import { importCsv } from '../functions/importCsv.functions';
import { bulkUpdateProducts } from '../functions/bulkUpdateProducts.functions';
import { bulkDeleteRecords } from '../functions/bulkDeleteRecords.functions';
import { uploadProductImage } from '../functions/uploadProductImage.functions';
import { Card, CardContent } from '@project/components/ui/card';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { Badge } from '@project/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@project/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@project/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { Search, Plus, Download, Upload, Package, Pencil, Trash2, CheckSquare, ArrowUp, ArrowDown, FolderTree, Warehouse } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { toast } from 'sonner';
import { downloadCsv } from '../lib/exportHelper';
import { normalizeImageUrl, isDirectImageUrl, isHttpUrl } from '../lib/imageUrl';
import ViewToggle, { useViewMode } from '../components/ViewToggle';
import ImportDialog from '../components/ImportDialog';
import ProductImage from '../components/ProductImage';
import { getInventoryValuation, type GetInventoryValuationOutputType } from '../functions/getInventoryValuation.functions';
import { getProductSalesSummary } from '../functions/getProductSalesSummary.functions';
import { useTableControls, TableControls, SortTh, FieldDef } from '../components/TableControls';
import DateRangeFilter, { Range, eatBounds } from '../components/DateRangeFilter';
import SummaryTiles from '../components/SummaryTiles';
import CategoryRibbon, { CategoryLite, flattenCategories, matchesCategory, productCategoryId } from '../components/CategoryRibbon';
import { usePermissions } from '../hooks/usePermissions';
import HistoryDialog, { HistoryTarget, rowTap } from '../components/HistoryDialog';
import { Field, SubmitButton, DESTRUCTIVE } from '../components/DialogKit';

interface Product {
  id: string;
  productName?: string;
  sku?: string;
  costPrice?: number;
  sellingPrice?: number;
  stockQuantity?: number;
  status?: string;
  reorderLevel?: number;
  category?: string | string[];
  images?: { url: string }[];
}

type Category = CategoryLite;

type SortBy = 'name' | 'stock' | 'price' | 'value';
type SortDir = 'asc' | 'desc';

const SORT_LABELS: Record<SortBy, string> = {
  name: 'Name',
  stock: 'Stock',
  price: 'Selling Price',
  value: 'Stock Value',
};

const photoOf = (p: Product) => p.images?.[0]?.url;

const FIELDS: FieldDef<any>[] = [
  { key: 'productName', label: 'Product' }, { key: 'sku', label: 'SKU' }, { key: 'costPrice', label: 'Cost' },
  { key: 'sellingPrice', label: 'Selling' }, { key: 'stockQuantity', label: 'Stock' }, { key: 'reorderLevel', label: 'Reorder Level' },
  { key: 'status', label: 'Status' }, { key: 'description', label: 'Description' },
];

export default function InventoryPage() {
  const [history, setHistory] = useState<HistoryTarget | null>(null);
  const { can } = usePermissions();
  const { currentBranch } = useBranch();
  const [range, setRange] = useState<Range>({});
  const [valuation, setValuation] = useState<GetInventoryValuationOutputType | null>(null);
  const [sold, setSold] = useState<Record<string, { units: number; revenue: number; sales: number }>>({});
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState<SortBy>('name');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [viewMode, setViewMode] = useViewMode('inventory', 'list');
  const [importOpen, setImportOpen] = useState(false);

  // Form state
  const [formName, setFormName] = useState('');
  const [formSku, setFormSku] = useState('');
  const [formCost, setFormCost] = useState('');
  const [formSelling, setFormSelling] = useState('');
  const [formStock, setFormStock] = useState('0');
  const [formCategory, setFormCategory] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formImageUrl, setFormImageUrl] = useState(''); // photo link, entered or edited by hand
  const [saving, setSaving] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showBulk, setShowBulk] = useState(false);
  const [bulkAction, setBulkAction] = useState('');
  const [bulkStock, setBulkStock] = useState('');
  const [bulkCost, setBulkCost] = useState('');
  const [bulkSelling, setBulkSelling] = useState('');
  const [bulkCategory, setBulkCategory] = useState('');

  const load = async () => {
    const args = {
      branchId: currentBranch?.id,
      search,
      status: statusFilter && statusFilter !== 'all' ? statusFilter : undefined,
      sortBy,
      sortDir,
    };
    const key = keyOf('inventory', args);
    const apply = ([prods, cats]: [any, any]) => {
      setProducts(prods.products as Product[]);
      setCategories(cats.categories as Category[]);
    };
    // When the page first opens, a list seen before shows at once and the fresh one replaces it.
    // Reloads after an edit skip this so old figures never flash back.
    const hit = products.length === 0 ? peek<[any, any]>(key) : undefined;
    if (hit) apply(hit); else setLoading(true);
    try {
      apply(await remember(key, Promise.all([getProducts({ data: args ?? {} }), getCategories({ data: {} })])));
    } catch {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [search, statusFilter, sortBy, sortDir, currentBranch?.id]);

  const openEdit = (p: Product) => {
    setEditing(p);
    setFormName(p.productName || '');
    setFormSku(p.sku || '');
    setFormCost(String(p.costPrice || 0));
    setFormSelling(String(p.sellingPrice || 0));
    setFormStock(String(p.stockQuantity || 0));
    setFormCategory((Array.isArray(p.category) ? p.category[0] : p.category) || '');
    setFormDescription('');
    setFormImageUrl(photoOf(p) || '');
    setShowForm(true);
  };

  const openNew = () => {
    setEditing(null);
    setFormName(''); setFormSku(''); setFormCost(''); setFormSelling(''); setFormStock('0'); setFormDescription(''); setFormCategory('');
    setFormImageUrl('');
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!formName || !formSku || !formCost || !formSelling) {
      toast.error('Product name, SKU, cost price, and selling price are required');
      return;
    }
    setSaving(true);
    try {
      const res: any = await saveProduct({ data: {
        branchId: currentBranch?.id,
        id: editing?.id,
        productName: formName,
        sku: formSku,
        costPrice: Number(formCost),
        sellingPrice: Number(formSelling),
        stockQuantity: Number(formStock),
        category: formCategory || undefined,
        description: formDescription || undefined,
      } });
      const productId = editing?.id || res?.product?.id;

      const originalUrl = editing ? (photoOf(editing) || '') : '';
      const newUrl = formImageUrl.trim();

      if (productId && newUrl !== originalUrl) {
        try {
          if (newUrl) {
            const normalized = normalizeImageUrl(newUrl);
            if (!isHttpUrl(normalized)) {
              toast.warning('Product saved, but the photo link must start with http:// or https:// — photo not updated.');
            } else {
              await uploadProductImage({ data: { productId, imageUrl: normalized, filename: `${formSku}.jpg` } });
            }
          } else {
            await uploadProductImage({ data: { productId, remove: true } });
          }
        } catch (err: any) {
          toast.warning(`Product saved, but the photo failed: ${err.message || 'upload error'}`);
        }
      }

      toast.success(editing ? 'Product updated' : 'Product created');
      setShowForm(false);
      load();
    } catch (e: any) {
      toast.error(e.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteRecord({ data: { table: 'products', id } });
      toast.success('Product deleted');
      load();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleExport = async () => {
    try {
      const res = await exportCsv({ data: { table: 'products' } });
      downloadCsv(res.csv, res.filename);
      toast.success('Exported');
    } catch { toast.error('Export failed'); }
  };

  const runImport = async (rows: Record<string, string>[]) => {
    const res = await importCsv({ data: { table: 'products', rows } });
    return { imported: res.imported, updated: res.updated, errors: res.errors };
  };

  const handleBulkAction = async () => {
    if (selectedIds.size === 0) return toast.error('Select products first');
    if (!bulkAction) return toast.error('Select an action');
    if (bulkAction === 'assignCategory' && !bulkCategory) return toast.error('Select a category');
    try {
      if (bulkAction === 'delete') {
        const res = await bulkDeleteRecords({ data: { table: 'products', ids: Array.from(selectedIds) } });
        toast.success(`Deleted ${res.deleted} products`);
      } else {
        await bulkUpdateProducts({ data: {
          productIds: Array.from(selectedIds),
          action: bulkAction as any,
          stockQuantity: bulkAction === 'updateStock' ? Number(bulkStock) : undefined,
          costPrice: bulkAction === 'updatePrices' ? Number(bulkCost) || undefined : undefined,
          sellingPrice: bulkAction === 'updatePrices' ? Number(bulkSelling) || undefined : undefined,
          categoryId: bulkAction === 'assignCategory' ? bulkCategory : undefined,
        } });
        toast.success(`Updated ${selectedIds.size} products`);
      }
      setSelectedIds(new Set());
      setShowBulk(false);
      setBulkAction('');
      setBulkCategory('');
      load();
    } catch (err: any) { toast.error(err.message || 'Failed'); }
  };

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelectedIds(next);
  };

  // Products in the category chosen on the ribbon (a category includes its sub-categories).
  const shown = products.filter(p => matchesCategory(categoryFilter, productCategoryId(p), categories));
  const categoryOptions = flattenCategories(categories);

  // Tiles follow the date range and the category picked on the ribbon.
  const shownKey = categoryFilter ? shown.map(p => p.id).join(',') : '';
  useEffect(() => {
    if (categoryFilter && products.length === 0) return;
    const b = eatBounds(range);
    const start = range.start ? new Date(b.from - 1).toISOString() : undefined;
    const end = range.end ? new Date(b.to).toISOString() : undefined;
    const productIds = categoryFilter ? shown.map(p => p.id) : undefined;
    let live = true;
    getInventoryValuation({ data: { branchId: currentBranch?.id, start, end, productIds } })
      .then(v => { if (live) setValuation(v); }).catch(() => { if (live) setValuation(null); });
    getProductSalesSummary({ data: { branchId: currentBranch?.id, start, end } })
      .then(r => { if (live) setSold(r.byProduct); }).catch(() => {});
    return () => { live = false; };
  }, [range.start?.getTime(), range.end?.getTime(), currentBranch?.id, categoryFilter, shownKey]);
  const soldUnits = shown.reduce((a, p) => a + (sold[p.id]?.units || 0), 0);
  const soldValue = shown.reduce((a, p) => a + (sold[p.id]?.revenue || 0), 0);
  const scope = categoryFilter ? (categoryOptions.find(c => c.id === categoryFilter)?.label || 'Category') : 'All products';

  const toggleAll = () => {
    setSelectedIds(selectedIds.size === shown.length ? new Set() : new Set(shown.map(p => p.id)));
  };

  const tc = useTableControls(shown, FIELDS);
  const fmt = (n?: number) => n != null ? `KES ${n.toLocaleString()}` : 'KES 0';

  const toggleSortDir = () => setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));

  const renderActions = (p: Product) => (
    <div className="flex justify-end gap-1">
      {can('inventory', 'edit') && <Button variant="ghost" size="sm" onClick={() => openEdit(p)}><Pencil className="w-3.5 h-3.5" /></Button>}
      {can('inventory', 'delete') && <AlertDialog>
        <AlertDialogTrigger asChild><Button variant="ghost" size="sm" className="text-destructive"><Trash2 className="w-3.5 h-3.5" /></Button></AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete product?</AlertDialogTitle>
            <AlertDialogDescription>This will permanently delete {p.productName}.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => handleDelete(p.id)} className={DESTRUCTIVE}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>}
    </div>
  );

  const statusBadge = (p: Product) => (
    <Badge variant={p.status === 'Active' ? 'default' : 'secondary'} className={p.status === 'Active' ? 'bg-accent/10 text-accent border-accent/20' : 'bg-destructive/10 text-destructive border-destructive/20'}>
      {p.status}
    </Badge>
  );

  const normalizedFormUrl = formImageUrl ? normalizeImageUrl(formImageUrl) : '';

  return (
    <div className="p-6 space-y-6">
      <div className="sticky top-0 z-20 -mx-6 -mt-6 px-6 pt-6 pb-4 space-y-4 bg-background/95 backdrop-blur border-b border-border">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Inventory</h1>
          <p className="text-sm text-muted-foreground">{shown.length} products</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <ViewToggle value={viewMode} onChange={setViewMode} />
          {selectedIds.size > 0 && can('inventory', 'edit') && (
            <Button variant="outline" size="sm" onClick={() => setShowBulk(true)}>
              <CheckSquare className="w-4 h-4 mr-1" /> Bulk Actions ({selectedIds.size})
            </Button>
          )}
          {can('inventory', 'export') && <Button variant="outline" size="sm" className="border-primary text-primary hover:bg-primary/10" onClick={handleExport}><Download className="w-4 h-4 mr-1" /> Export</Button>}
          {can('inventory', 'import') && <Button variant="outline" size="sm" className="border-accent text-accent hover:bg-accent/10" onClick={() => setImportOpen(true)}><Upload className="w-4 h-4 mr-1" /> Import</Button>}
          {can('categories', 'view') && <Button asChild variant="outline" size="sm"><Link to="/categories"><FolderTree className="w-4 h-4 mr-1" /> Categories</Link></Button>}
          {can('inventory', 'view') && <Button asChild variant="outline" size="sm"><Link to="/storages"><Warehouse className="w-4 h-4 mr-1" /> Storages</Link></Button>}
          {can('inventory', 'create') && <Button size="sm" onClick={openNew}><Plus className="w-4 h-4 mr-1" /> Add Product</Button>}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 flex flex-wrap gap-2 items-center">
          <DateRangeFilter value={range} onChange={setRange} />
          <TableControls c={tc} />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40"><SelectValue placeholder="All Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="Active">Active</SelectItem>
            <SelectItem value="Inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {valuation && (
        <SummaryTiles items={range.start || range.end ? [
          { label: 'Opening Inventory', value: fmt(valuation.start?.value ?? valuation.current.value), sub: `${(valuation.start?.units ?? valuation.current.units).toLocaleString()} units` },
          { label: 'Closing Inventory', value: fmt(valuation.end?.value ?? valuation.current.value), sub: `${(valuation.end?.units ?? valuation.current.units).toLocaleString()} units` },
          { label: 'Change', value: fmt((valuation.end?.value ?? valuation.current.value) - (valuation.start?.value ?? valuation.current.value)) },
          { label: 'Current Value', value: fmt(valuation.current.value), sub: `${valuation.current.units.toLocaleString()} units` },
          { label: 'Sold in Range', value: fmt(soldValue), sub: `${soldUnits.toLocaleString()} units · ${scope}` },
        ] : [
          { label: 'Inventory Value', value: fmt(valuation.current.value), sub: `At cost · ${scope}` },
          { label: 'Units in Stock', value: valuation.current.units.toLocaleString() },
          { label: 'Products', value: String(shown.length), sub: `${shown.filter(p => p.status === 'Active').length} active` },
          { label: 'Low Stock', value: String(shown.filter(p => (p.stockQuantity || 0) <= (p.reorderLevel || 0)).length), sub: 'at or below reorder level' },
          { label: 'Units Sold', value: soldUnits.toLocaleString(), sub: `${fmt(soldValue)} all time` },
        ]} />
      )}
      <CategoryRibbon categories={categories} selected={categoryFilter} onSelect={setCategoryFilter} />
      </div>

      {viewMode === 'list' ? (
        <Card className="bg-card border-border">
          <CardContent className="p-0">
            <div className="overflow-auto max-h-[65vh]">
              <table className="w-full text-sm">
                <thead className="sticky top-0 z-10 bg-card">
                  <tr className="border-b border-border text-muted-foreground bg-card">
                    <th className="p-3 w-8"><input type="checkbox" checked={selectedIds.size === shown.length && shown.length > 0} onChange={toggleAll} className="rounded" /></th>
                    <SortTh c={tc} k="productName" className="text-left">Product</SortTh>
                    <SortTh c={tc} k="sku" className="text-left">SKU</SortTh>
                    <SortTh c={tc} k="costPrice" className="text-right">Cost</SortTh>
                    <SortTh c={tc} k="sellingPrice" className="text-right">Selling</SortTh>
                    <SortTh c={tc} k="stockQuantity" className="text-right">Stock</SortTh>
                    <SortTh c={tc} k="status" className="text-center">Status</SortTh>
                    <th className="text-right p-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    [...Array(5)].map((_, i) => (
                      <tr key={i} className="border-b border-border">
                        <td className="p-3"></td>
                        {[...Array(7)].map((_, j) => <td key={j} className="p-3"><div className="h-4 bg-muted rounded animate-pulse" /></td>)}
                      </tr>
                    ))
                  ) : tc.view.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center py-12 text-muted-foreground">
                        <Package className="w-10 h-10 mx-auto mb-2 opacity-40" />
                        No products found
                      </td>
                    </tr>
                  ) : (
                    tc.view.map((p: Product) => (
                      <tr onClick={rowTap(() => setHistory({ kind: 'product', id: p.id, title: p.productName || 'Product', subtitle: p.sku ? `SKU ${p.sku}` : undefined }))} title="Tap to see history" key={p.id} className="border-b border-border hover:bg-muted/30 cursor-pointer transition-colors">
                        <td className="p-3"><input type="checkbox" checked={selectedIds.has(p.id)} onChange={() => toggleSelect(p.id)} className="rounded" /></td>
                        <td className="p-3 font-medium text-foreground max-w-xs">
                          <div className="flex items-center gap-3">
                            <ProductImage src={photoOf(p)} alt={p.productName} className="w-10 h-10" />
                            <span className="break-words whitespace-normal min-w-0">{p.productName}</span>
                          </div>
                        </td>
                        <td className="p-3 text-muted-foreground font-mono text-xs break-all">{p.sku}</td>
                        <td className="p-3 text-right text-muted-foreground whitespace-nowrap">{fmt(p.costPrice)}</td>
                        <td className="p-3 text-right text-foreground whitespace-nowrap">{fmt(p.sellingPrice)}</td>
                        <td className="p-3 text-right">
                          <span className={p.stockQuantity && p.stockQuantity > 0 ? 'text-accent' : 'text-destructive'}>{p.stockQuantity || 0}</span>
                        </td>
                        <td className="p-3 text-center">{statusBadge(p)}</td>
                        <td className="p-3 text-right">{renderActions(p)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {shown.length > 0 && (
            <label className="flex items-center gap-2 text-xs text-muted-foreground select-none w-fit cursor-pointer">
              <input type="checkbox" checked={selectedIds.size === shown.length} onChange={toggleAll} className="rounded" />
              Select all
            </label>
          )}
          {/* Six tiles per row on large screens */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 items-stretch">
            {loading ? (
              [...Array(6)].map((_, i) => (
                <Card key={i} className="bg-card border-border"><CardContent className="p-2"><div className="aspect-[2/1] bg-muted rounded animate-pulse" /></CardContent></Card>
              ))
            ) : tc.view.length === 0 ? (
              <Card className="col-span-full bg-card border-border">
                <CardContent className="py-12 text-center text-muted-foreground">
                  <Package className="w-10 h-10 mx-auto mb-2 opacity-40" />
                  No products found
                </CardContent>
              </Card>
            ) : tc.view.map((p: Product) => (
              <Card onClick={rowTap(() => setHistory({ kind: 'product', id: p.id, title: p.productName || 'Product', subtitle: p.sku ? `SKU ${p.sku}` : undefined }))} key={p.id} className={`cursor-pointer bg-card flex flex-col ${selectedIds.has(p.id) ? 'border-primary' : 'border-border'}`}>
                <CardContent className="p-2 space-y-1.5 flex flex-col flex-1">
                  <div className="relative">
                    {/* Same 2:1 frame as before; the photo sits in it as a square, shown whole. */}
                    <div className="w-full aspect-[2/1] rounded-lg bg-muted/50 flex items-center justify-center overflow-hidden">
                      <ProductImage src={photoOf(p)} alt={p.productName} fit="contain" className="h-full !w-auto" />
                    </div>
                    <input type="checkbox" checked={selectedIds.has(p.id)} onChange={() => toggleSelect(p.id)} className="absolute top-1.5 left-1.5 rounded" />
                    <div className="absolute top-1.5 right-1.5 scale-90 origin-top-right">{statusBadge(p)}</div>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[14.4px] font-medium text-foreground break-words whitespace-normal leading-snug [overflow-wrap:anywhere]">{p.productName}</p>
                    <p className="text-[11px] text-muted-foreground font-mono break-all mt-0.5">{p.sku}</p>
                  </div>
                  <div className="grid grid-cols-3 gap-1 text-[11px] leading-tight mt-auto">
                    <div className="min-w-0">
                      <p className="text-muted-foreground">Cost</p>
                      <p className="font-medium text-foreground break-words">{fmt(p.costPrice)}</p>
                    </div>
                    <div className="min-w-0">
                      <p className="text-muted-foreground">Selling</p>
                      <p className="font-semibold text-primary break-words">{fmt(p.sellingPrice)}</p>
                    </div>
                    <div className="min-w-0">
                      <p className="text-muted-foreground">Stock</p>
                      <p className={`font-semibold ${p.stockQuantity && p.stockQuantity > 0 ? 'text-accent' : 'text-destructive'}`}>{p.stockQuantity || 0}</p>
                    </div>
                  </div>
                  <div className="border-t border-border pt-1">{renderActions(p)}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <ImportDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        title="Import Products"
        template="products"
        chunkSize={100}
        description={<>
          Columns: <span className="font-medium text-foreground">Product Name, SKU, Cost Price, Selling Price, Stock Quantity, Category (optional), Subcategory (optional), Image URL (optional)</span>. Products matched by SKU are updated. <span className="font-medium text-foreground">Category</span> is the main category and <span className="font-medium text-foreground">Subcategory</span> the one under it (e.g. E-Liquids / Salt Nic); put the Category in the same row as the Subcategory. Unknown categories and subcategories are created automatically.
          <br /><br />
          <span className="font-medium text-foreground">Image URL</span> must be a direct link to a photo already hosted online — Google Drive and Dropbox share links are converted automatically. For other sites, use the direct image address (right-click the photo → "Copy Image Address"), not a viewer page link. Free options: imgur.com, ImgBB, or Cloudinary. A blank Image URL leaves an existing product's photo unchanged.
        </>}
        onImport={runImport}
        onDone={load}
      />

      {/* Product Form Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Product' : 'New Product'}</DialogTitle>
            <DialogDescription>Products are matched by SKU. A product with a 0 cost or selling price is saved as Inactive.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {/* Photo */}
            <div className="flex items-start gap-4 rounded-lg border border-border bg-muted/40 p-3">
              <ProductImage src={normalizedFormUrl || null} alt="Product photo" className="w-24 h-24" />
              <div className="space-y-1.5 flex-1 min-w-0">
                <Label className="block">Product photo link</Label>
                <Input
                  value={formImageUrl}
                  onChange={e => setFormImageUrl(e.target.value)}
                  placeholder="https://example.com/photo.jpg"
                />
                {formImageUrl && !isDirectImageUrl(normalizedFormUrl) && (
                  <p className="text-[11px] text-secondary">
                    This looks like a page link rather than a direct image link. If the photo doesn't appear after saving, use the direct image address instead (right-click the photo → "Copy Image Address").
                  </p>
                )}
                <p className="text-[11px] text-muted-foreground">
                  Paste a link to a photo already hosted online. Google Drive and Dropbox share links are converted automatically. Other options: imgur.com, ImgBB, Cloudinary. Leave blank to remove the photo.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Field label="Product Name" required>
                <Input value={formName} onChange={e => setFormName(e.target.value)} placeholder="e.g. IGET Bar 3500" />
              </Field>
              <Field label="SKU" required>
                <Input value={formSku} onChange={e => setFormSku(e.target.value)} placeholder="e.g. IGET-3500-MAN" />
              </Field>
              <Field label="Cost Price (KES)" required error={formCost !== '' && Number(formCost) < 0 ? 'Cannot be negative' : ''}>
                <Input type="number" min={0} value={formCost} onChange={e => setFormCost(e.target.value)} placeholder="0.00" />
              </Field>
              <Field label="Selling Price (KES)" required
                error={formSelling !== '' && Number(formSelling) < 0 ? 'Cannot be negative'
                  : formSelling !== '' && formCost !== '' && Number(formSelling) > 0 && Number(formSelling) < Number(formCost) ? 'Lower than the cost price' : ''}>
                <Input type="number" min={0} value={formSelling} onChange={e => setFormSelling(e.target.value)} placeholder="0.00" />
              </Field>
              <Field label="Stock Quantity">
                <Input type="number" value={formStock} onChange={e => setFormStock(e.target.value)} />
              </Field>
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select value={formCategory} onValueChange={setFormCategory}>
                  <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>
                    {categoryOptions.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            {(Number(formCost) === 0 || Number(formSelling) === 0) && formCost !== '' && formSelling !== '' && (
              <p className="text-xs text-secondary">A product with a 0 cost or selling price is saved as Inactive.</p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
            <SubmitButton onClick={handleSave} busy={saving}
              disabled={!formName.trim() || !formSku.trim() || formCost === '' || formSelling === '' || Number(formCost) < 0 || Number(formSelling) < 0}>Save</SubmitButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Actions Dialog */}
      <Dialog open={showBulk} onOpenChange={setShowBulk}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Bulk Actions ({selectedIds.size} products)</DialogTitle>
            <DialogDescription>Choose what to change on all the selected products.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Action</Label>
              <Select value={bulkAction} onValueChange={setBulkAction}>
                <SelectTrigger><SelectValue placeholder="Select action" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="activate">Set Active</SelectItem>
                  <SelectItem value="deactivate">Set Inactive</SelectItem>
                  <SelectItem value="updateStock">Update Stock</SelectItem>
                  <SelectItem value="updatePrices">Update Prices</SelectItem>
                  <SelectItem value="assignCategory">Assign Category</SelectItem>
                  <SelectItem value="delete">Delete Selected</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {bulkAction === 'updateStock' && (
              <Field label="New Stock Quantity" required><Input type="number" value={bulkStock} onChange={e => setBulkStock(e.target.value)} /></Field>
            )}
            {bulkAction === 'updatePrices' && (
              <div className="grid grid-cols-2 gap-4">
                <Field label="Cost Price (KES)" hint="Leave empty to keep"><Input type="number" min={0} value={bulkCost} onChange={e => setBulkCost(e.target.value)} /></Field>
                <Field label="Selling Price (KES)" hint="Leave empty to keep"><Input type="number" min={0} value={bulkSelling} onChange={e => setBulkSelling(e.target.value)} /></Field>
              </div>
            )}
            {bulkAction === 'assignCategory' && (
              <div className="space-y-1.5">
                <Label>Category<span className="text-destructive ml-0.5">*</span></Label>
                <Select value={bulkCategory} onValueChange={setBulkCategory}>
                  <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>{categoryOptions.map(c => <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            )}
            {bulkAction === 'delete' && (
              <p className="text-xs text-destructive rounded-lg border border-destructive/40 bg-destructive/5 p-3">This permanently deletes {selectedIds.size} product(s). It cannot be undone.</p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowBulk(false)}>Cancel</Button>
            {bulkAction === 'delete' ? (
              <AlertDialog>
                <AlertDialogTrigger asChild><Button variant="destructive">Delete</Button></AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete {selectedIds.size} products?</AlertDialogTitle>
                    <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleBulkAction} className={DESTRUCTIVE}>Delete</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            ) : (
              <SubmitButton onClick={handleBulkAction}
                disabled={!bulkAction || (bulkAction === 'assignCategory' && !bulkCategory) || (bulkAction === 'updateStock' && bulkStock === '') || (bulkAction === 'updatePrices' && bulkCost === '' && bulkSelling === '')}>Apply</SubmitButton>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <HistoryDialog target={history} onClose={() => setHistory(null)} />
    </div>
  );
}