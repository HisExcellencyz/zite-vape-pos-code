import { useState, useEffect, useMemo } from 'react';
import { getPurchaseOrders } from '../functions/getPurchaseOrders.functions';
import { savePurchaseOrder } from '../functions/savePurchaseOrder.functions';
import { verifyPurchaseOrder } from '../functions/verifyPurchaseOrder.functions';
import { generateLpoPdf } from '../functions/generateLpoPdf.functions';
import { exportLpoCsv } from '../functions/exportLpoCsv.functions';
import { getProducts } from '../functions/getProducts.functions';
import { getSuppliers } from '../functions/getSuppliers.functions';
import { deleteRecord } from '../functions/deleteRecord.functions';
import { importLpos } from '../functions/importLpos.functions';
import { getCategories } from '../functions/getCategories.functions';
import { manageSupplierSupplies } from '../functions/manageSupplierSupplies.functions';
import { Card, CardContent } from '@project/components/ui/card';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { Badge } from '@project/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@project/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { Checkbox } from '@project/components/ui/checkbox';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@project/components/ui/alert-dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@project/components/ui/dropdown-menu';
import { Plus, Upload, FileText, Search, Trash2, ClipboardCheck, FileSpreadsheet, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { downloadCsv } from '../lib/exportHelper';
import { DatePicker } from '@project/components/ui/date-picker';
import ViewToggle, { useViewMode } from '../components/ViewToggle';
import ImportDialog from '../components/ImportDialog';
import ProductMultiSearch from '../components/ProductMultiSearch';
import { buildCategoryTree, productCategoryId, CategoryLite } from '../components/CategoryRibbon';
import { useBranch } from '../hooks/useBranch';
import { usePermissions } from '../hooks/usePermissions';
import { keyOf, peek, remember } from '../lib/listCache';
import { Field, FormSection, SubmitButton, DESTRUCTIVE } from '../components/DialogKit';
import { PageHeader } from '../components/PageFrame';

interface LPOItem {
  productId: string;
  productName: string;
  sku?: string;
  quantity: number;
  unitPrice: number;
  verified?: boolean;
  verifiedQty?: number;
}

interface PurchaseOrder {
  id: string;
  lpoNumber?: string;
  supplierName?: string;
  supplier?: string[];
  orderDate?: string;
  expectedDeliveryDate?: string;
  status?: string;
  totalAmount?: number;
  courierFee?: number;
  notes?: string;
  itemsJson?: string;
}

interface Product { id: string; productName?: string; sku?: string; costPrice?: number; stockQuantity?: number; category?: string | string[]; }
interface Supplier { id: string; supplierName?: string; }
interface Supplies { productIds: string[]; categoryIds: string[]; }

const statusColors: Record<string, string> = {
  draft: 'bg-muted/10 text-muted-foreground border-border/20',
  sent: 'bg-accent/10 text-accent border-accent/20',
  partial: 'bg-secondary/10 text-secondary border-secondary/20',
  verified: 'bg-accent/10 text-accent border-accent/20',
  cancelled: 'bg-destructive/10 text-destructive border-destructive/20',
};

export default function PurchaseOrdersPage() {
  const { can } = usePermissions();
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [categories, setCategories] = useState<CategoryLite[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [showVerify, setShowVerify] = useState<PurchaseOrder | null>(null);
  const [showDetail, setShowDetail] = useState<PurchaseOrder | null>(null);
  const [viewMode, setViewMode] = useViewMode('purchase-orders', 'list');
  const { currentBranch } = useBranch();

  const [editId, setEditId] = useState<string | undefined>();
  const [supplierId, setSupplierId] = useState('');
  const [orderDate, setOrderDate] = useState<Date | undefined>(new Date());
  const [expectedDate, setExpectedDate] = useState<Date | undefined>(undefined);
  const [notes, setNotes] = useState('');
  const [courier, setCourier] = useState('');
  const [items, setItems] = useState<LPOItem[]>([]);
  const [saving, setSaving] = useState(false);

  // What the chosen supplier supplies (ticked on the supplier's account > Supplies tab).
  const [supplies, setSupplies] = useState<Supplies | null>(null);

  const [verifyItems, setVerifyItems] = useState<LPOItem[]>([]);
  const [verifying, setVerifying] = useState(false);

  const load = async () => {
    const key = keyOf('purchase-orders', currentBranch?.id);
    const apply = ([o, p, s, c]: any[]) => {
      setOrders(o.orders as PurchaseOrder[]);
      setProducts(p.products as Product[]);
      setSuppliers(s.suppliers as Supplier[]);
      setCategories(c.categories as CategoryLite[]);
    };
    // When the page first opens, a list seen before shows at once and the fresh one replaces it.
    // Reloads after an edit skip this so old figures never flash back.
    const hit = orders.length === 0 && products.length === 0 ? peek<any[]>(key) : undefined;
    if (hit) apply(hit); else setLoading(true);
    try {
      apply(await remember(key, Promise.all([
        getPurchaseOrders({ data: { branchId: currentBranch?.id } }),
        getProducts({ data: { branchId: currentBranch?.id } }),
        getSuppliers({ data: {} }),
        getCategories({ data: {} }),
      ])));
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [currentBranch?.id]);

  // Fetch the supplier's products and categories whenever the supplier changes.
  useEffect(() => {
    if (!supplierId) { setSupplies(null); return; }
    let off = false;
    setSupplies(null);
    manageSupplierSupplies({ data: { action: 'get', supplierId } })
      .then(r => { if (!off) setSupplies({ productIds: r.productIds, categoryIds: r.categoryIds }); })
      .catch(() => { if (!off) setSupplies({ productIds: [], categoryIds: [] }); });
    return () => { off = true; };
  }, [supplierId]);

  // Products offered in the search dropdown: those the supplier supplies (directly, or through a ticked
  // category and everything under it, at any depth). A supplier with nothing ticked yet offers the whole catalogue.
  const supplierProducts = useMemo(() => {
    if (!supplies || (supplies.productIds.length === 0 && supplies.categoryIds.length === 0)) return products;
    // A ticked category covers every level under it.
    const { descendantsOf } = buildCategoryTree(categories);
    const cats = new Set<string>();
    supplies.categoryIds.forEach(cid => { cats.add(cid); descendantsOf(cid).forEach(id => cats.add(id)); });
    const direct = new Set(supplies.productIds);
    return products.filter(p => direct.has(p.id) || cats.has(productCategoryId(p)));
  }, [products, categories, supplies]);

  const fmt = (n?: number) => `KES ${(n || 0).toLocaleString()}`;

  const openNewForm = () => {
    setEditId(undefined); setSupplierId(''); setOrderDate(new Date());
    setExpectedDate(undefined); setNotes(''); setCourier(''); setItems([]); setShowForm(true);
  };

  const openEditForm = (o: PurchaseOrder) => {
    setEditId(o.id);
    setSupplierId(o.supplier?.[0] || '');
    setOrderDate(o.orderDate ? new Date(o.orderDate) : new Date());
    setExpectedDate(o.expectedDeliveryDate ? new Date(o.expectedDeliveryDate) : undefined);
    setNotes(o.notes || '');
    setCourier(o.courierFee ? String(o.courierFee) : '');
    try { setItems(JSON.parse(o.itemsJson || '[]')); } catch { setItems([]); }
    setShowForm(true);
  };

  // Adds every ticked product at once (products already on the LPO are skipped).
  const addProducts = (list: Product[]) => {
    setItems(prev => {
      const next = [...prev];
      for (const p of list) {
        if (next.some(i => i.productId === p.id)) continue;
        next.push({ productId: p.id, productName: p.productName || '', sku: p.sku, quantity: 1, unitPrice: p.costPrice || 0 });
      }
      return next;
    });
  };

  const courierFee = Math.max(0, Number(courier) || 0);
  const itemsTotal = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0) + courierFee;

  const handleSave = async () => {
    if (!supplierId) return toast.error('Select a supplier');
    if (items.length === 0) return toast.error('Add at least one product');
    setSaving(true);
    try {
      await savePurchaseOrder({ data: {
        id: editId,
        supplierId,
        branchId: currentBranch?.id,
        orderDate: orderDate ? format(orderDate, 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'),
        expectedDeliveryDate: expectedDate ? format(expectedDate, 'yyyy-MM-dd') : undefined,
        notes: notes || undefined,
        courierFee,
        items,
      } });
      toast.success(editId ? 'LPO updated' : 'LPO created');
      setShowForm(false);
      load();
    } catch (e: any) { toast.error(e.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const openVerify = (o: PurchaseOrder) => {
    let parsed: LPOItem[] = [];
    try { parsed = JSON.parse(o.itemsJson || '[]'); } catch {}
    setVerifyItems(parsed.map(i => ({ ...i, verified: i.verified || false, verifiedQty: i.verifiedQty ?? i.quantity })));
    setShowVerify(o);
  };

  const handleVerify = async () => {
    if (!showVerify) return;
    setVerifying(true);
    try {
      const res = await verifyPurchaseOrder({ data: { orderId: showVerify.id, items: verifyItems.map(i => ({ ...i, verified: i.verified ?? false, verifiedQty: i.verifiedQty ?? 0 })) } });
      toast.success(res.message);
      setShowVerify(null);
      load();
    } catch (e: any) { toast.error(e.message || 'Failed'); }
    finally { setVerifying(false); }
  };

  const handleDownloadPdf = async (o: PurchaseOrder, branded = true) => {
    try {
      toast.info(`Generating ${branded ? 'branded' : 'unbranded'} PDF...`);
      const res = await generateLpoPdf({ data: { orderId: o.id, branded } });
      const link = document.createElement('a');
      link.href = res.url;
      link.download = `${o.lpoNumber || 'LPO'}${branded ? '' : '-unbranded'}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch { toast.error('PDF generation failed'); }
  };

  const handleDownloadExcel = async (o: PurchaseOrder) => {
    try {
      const res = await exportLpoCsv({ data: { orderId: o.id } });
      downloadCsv(res.csv, res.filename);
      toast.success('Downloaded');
    } catch { toast.error('Export failed'); }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteRecord({ data: { table: 'purchaseOrders', id } });
      toast.success('Deleted');
      load();
    } catch { toast.error('Delete failed'); }
  };

  const runImport = async (rows: Record<string, string>[]) => {
    const res = await importLpos({ data: { rows } });
    return { imported: res.imported, skipped: res.skipped, errors: res.errors };
  };

  const renderActions = (o: PurchaseOrder) => (
    <div className="flex items-center justify-end gap-1 flex-wrap">
      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setShowDetail(o)} title="View"><Eye className="w-3.5 h-3.5" /></Button>
      {o.status !== 'verified' && o.status !== 'cancelled' && can('purchaseOrders', 'approve') && (
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openVerify(o)} title="Verify"><ClipboardCheck className="w-3.5 h-3.5" /></Button>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-7 w-7" title="Download PDF"><FileText className="w-3.5 h-3.5" /></Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => handleDownloadPdf(o, true)}>Branded PDF</DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleDownloadPdf(o, false)}>Unbranded PDF</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDownloadExcel(o)} title="Excel"><FileSpreadsheet className="w-3.5 h-3.5" /></Button>
      {o.status === 'draft' && can('purchaseOrders', 'edit') && (
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEditForm(o)} title="Edit"><Search className="w-3.5 h-3.5" /></Button>
      )}
      {can('purchaseOrders', 'delete') && <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive"><Trash2 className="w-3.5 h-3.5" /></Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {o.lpoNumber}?</AlertDialogTitle>
            <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className={DESTRUCTIVE} onClick={() => handleDelete(o.id)}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>}
    </div>
  );

  const statusBadge = (o: PurchaseOrder) => (
    <Badge variant="secondary" className={statusColors[o.status || 'draft'] || statusColors.draft}>{o.status || 'Draft'}</Badge>
  );

  return (
    <div className="p-6 space-y-6">
      <PageHeader subtitle={<>{orders.length} LPOs</>} actions={<>
          <ViewToggle value={viewMode} onChange={setViewMode} />
          {can('purchaseOrders', 'import') && <Button variant="outline" size="sm" className="border-accent text-accent hover:bg-accent/10" onClick={() => setImportOpen(true)}><Upload className="w-4 h-4 mr-1" /> Import</Button>}
          {can('purchaseOrders', 'create') && <Button size="sm" onClick={openNewForm}><Plus className="w-4 h-4 mr-1" /> New LPO</Button>}
      </>} />

      {viewMode === 'list' ? (
        <Card className="bg-card border-border">
          <CardContent className="p-0">
            <div className="overflow-auto max-h-[65vh]">
              <table className="w-full text-sm">
                <thead className="sticky top-0 z-10 bg-card">
                  <tr className="border-b border-border text-muted-foreground bg-card">
                    <th className="text-left p-3 font-medium">LPO #</th>
                    <th className="text-left p-3 font-medium">Supplier</th>
                    <th className="text-left p-3 font-medium">Date</th>
                    <th className="text-left p-3 font-medium">Status</th>
                    <th className="text-right p-3 font-medium">Total</th>
                    <th className="text-right p-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    [...Array(4)].map((_, i) => (
                      <tr key={i} className="border-b border-border">
                        {[...Array(6)].map((_, j) => <td key={j} className="p-3"><div className="h-4 bg-muted rounded animate-pulse" /></td>)}
                      </tr>
                    ))
                  ) : orders.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-12 text-muted-foreground">
                      <FileText className="w-10 h-10 mx-auto mb-2 opacity-40" />
                      No purchase orders yet
                    </td></tr>
                  ) : orders.map(o => (
                    <tr key={o.id} className="border-b border-border hover:bg-muted/30">
                      <td className="p-3 font-mono text-xs text-primary font-semibold">{o.lpoNumber}</td>
                      <td className="p-3 text-foreground break-words whitespace-normal">{o.supplierName}</td>
                      <td className="p-3 text-foreground whitespace-nowrap">{o.orderDate ? format(new Date(o.orderDate), 'dd MMM yyyy') : '-'}</td>
                      <td className="p-3">{statusBadge(o)}</td>
                      <td className="p-3 text-right font-semibold text-foreground whitespace-nowrap">{fmt(o.totalAmount)}</td>
                      <td className="p-3 text-right">{renderActions(o)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {loading ? (
            [...Array(3)].map((_, i) => (
              <Card key={i} className="bg-card border-border"><CardContent className="p-4"><div className="h-28 bg-muted rounded animate-pulse" /></CardContent></Card>
            ))
          ) : orders.length === 0 ? (
            <Card className="col-span-full bg-card border-border">
              <CardContent className="py-12 text-center text-muted-foreground">
                <FileText className="w-10 h-10 mx-auto mb-2 opacity-40" />
                No purchase orders yet
              </CardContent>
            </Card>
          ) : orders.map(o => (
            <Card key={o.id} className="bg-card border-border">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-mono text-sm text-primary font-semibold break-all min-w-0">{o.lpoNumber}</p>
                  <div className="shrink-0">{statusBadge(o)}</div>
                </div>
                <p className="text-sm font-medium text-foreground break-words whitespace-normal">{o.supplierName}</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="min-w-0">
                    <p className="text-muted-foreground">Order Date</p>
                    <p className="text-foreground">{o.orderDate ? format(new Date(o.orderDate), 'dd MMM yyyy') : '-'}</p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-muted-foreground">Expected</p>
                    <p className="text-foreground">{o.expectedDeliveryDate ? format(new Date(o.expectedDeliveryDate), 'dd MMM yyyy') : '-'}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-muted-foreground">Total</span>
                  <span className="text-lg font-bold text-primary break-words text-right">{fmt(o.totalAmount)}</span>
                </div>
                <div className="border-t border-border pt-2">{renderActions(o)}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ImportDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        title="Import Purchase Orders (LPOs)"
        template="lpos"
        description={<>
          One row per product (SKU). Rows sharing the same <span className="font-medium text-foreground">LPO Number</span> become one LPO.
          Columns: <span className="font-medium text-foreground">LPO Number, Supplier Name, Order Date, Expected Delivery Date, Status, Product SKU, Quantity, Unit Price, Courier Fee, Notes</span>.
          <br />Dates can be in the past (YYYY-MM-DD or DD/MM/YYYY). Status: Draft, Sent, Partially Verified, Verified or Cancelled. Imported LPOs are recorded as history only — they do not change stock or create purchases. Existing LPO numbers are skipped.
        </>}
        onImport={runImport}
        onDone={load}
      />

      {/* New / edit LPO: once a supplier is chosen, clicking into the search box lists that supplier's products */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-4xl max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editId ? 'Edit' : 'New'} Purchase Order</DialogTitle>
            <DialogDescription>An LPO to send to a supplier. Stock changes only when the delivery is verified.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label>Supplier<span className="text-destructive ml-0.5">*</span></Label>
                <Select value={supplierId} onValueChange={setSupplierId}>
                  <SelectTrigger><SelectValue placeholder="Select supplier" /></SelectTrigger>
                  <SelectContent>{suppliers.map(s => <SelectItem key={s.id} value={s.id}>{s.supplierName}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <Field label="Order Date">
                <DatePicker value={orderDate} onChange={setOrderDate} />
              </Field>
              <Field label="Expected Delivery Date"
                error={expectedDate && orderDate && expectedDate < orderDate ? 'Before the order date' : ''}>
                <DatePicker value={expectedDate} onChange={setExpectedDate} />
              </Field>
            </div>

            <FormSection title="SKUs" description={supplierId ? "Click the search box to list this supplier's SKUs, then set quantity and unit price." : 'Select a supplier first.'}>
              <ProductMultiSearch
                key={supplierId || 'none'}
                items={supplierProducts}
                stockOf={p => p.stockQuantity || 0}
                addedIds={items.map(i => i.productId)}
                onAdd={addProducts}
                disabled={!supplierId}
                showOnFocus
                placeholder={supplierId ? 'Search products...' : 'Select a supplier first'}
              />

            {items.length > 0 && (
              <div className="space-y-2">
                {items.map((item, i) => (
                  <div key={item.productId} className="flex flex-wrap items-center gap-x-2 sm:gap-x-3 gap-y-2 sm:flex-nowrap bg-background/60 border border-border rounded-lg p-3">
                    <div className="min-w-0 basis-full sm:flex-1 sm:basis-0">
                      <p className="text-sm font-medium text-foreground break-words whitespace-normal">{item.productName}</p>
                      <p className="text-xs text-muted-foreground break-all">{item.sku}</p>
                    </div>
                    <Input type="number" value={item.quantity} onChange={e => setItems(items.map((it, j) => j === i ? { ...it, quantity: Number(e.target.value) || 1 } : it))} className="w-16 h-8 text-center" />
                    <span className="text-xs text-muted-foreground">×</span>
                    <Input type="number" value={item.unitPrice} onChange={e => setItems(items.map((it, j) => j === i ? { ...it, unitPrice: Number(e.target.value) || 0 } : it))} className="w-20 h-8 sm:w-24" />
                    <span className="ml-auto text-sm font-semibold text-right sm:w-24">{fmt(item.unitPrice * item.quantity)}</span>
                    <button onClick={() => setItems(items.filter((_, j) => j !== i))}><Trash2 className="w-3.5 h-3.5 text-destructive" /></button>
                  </div>
                ))}
              </div>
            )}
            </FormSection>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Field label="Courier Fee">
                <Input type="number" min={0} inputMode="decimal" aria-label="Courier fee" value={courier} onChange={e => setCourier(e.target.value)} placeholder="Optional" />
              </Field>
              <div className="sm:col-span-2"><Field label="Notes">
                <Input value={notes} onChange={e => setNotes(e.target.value)} placeholder="Optional" />
              </Field></div>
            </div>
          </div>
          <DialogFooter className="items-center">
            <span className="sm:mr-auto text-lg font-bold text-primary">Total {fmt(itemsTotal)}{courierFee > 0 && <span className="block text-xs font-normal text-muted-foreground">with courier {fmt(courierFee)}</span>}</span>
            <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
            <SubmitButton onClick={handleSave} busy={saving} disabled={!supplierId || items.length === 0}>{editId ? 'Save LPO' : 'Create LPO'}</SubmitButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!showVerify} onOpenChange={() => setShowVerify(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Verify Delivery — {showVerify?.lpoNumber}</DialogTitle>
            <DialogDescription>Tick each SKU that arrived and enter the quantity received. Verified quantities are added to stock.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            {verifyItems.map((item, i) => (
              <div key={item.productId} className="flex items-center gap-3 bg-muted/50 rounded-lg p-3">
                <Checkbox
                  checked={item.verified}
                  onCheckedChange={(checked) => setVerifyItems(verifyItems.map((it, j) => j === i ? { ...it, verified: !!checked } : it))}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground break-words whitespace-normal">{item.productName}</p>
                  <p className="text-xs text-muted-foreground">Ordered: {item.quantity} @ {fmt(item.unitPrice)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Label className="text-xs text-muted-foreground">Received:</Label>
                  <Input
                    type="number"
                    value={item.verifiedQty}
                    onChange={e => setVerifyItems(verifyItems.map((it, j) => j === i ? { ...it, verifiedQty: Number(e.target.value) || 0 } : it))}
                    className="w-20 h-8 text-center"
                    disabled={!item.verified}
                  />
                </div>
              </div>
            ))}
          </div>
          {!!showVerify?.courierFee && <p className="text-sm text-muted-foreground">Courier fee of {fmt(showVerify.courierFee)} is added to the purchase when every SKU is verified.</p>}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowVerify(null)}>Cancel</Button>
            <SubmitButton onClick={handleVerify} busy={verifying} disabled={!verifyItems.some(it => it.verified)}>Confirm Verification</SubmitButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!showDetail} onOpenChange={() => setShowDetail(null)}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{showDetail?.lpoNumber}</DialogTitle>
            <DialogDescription>Purchase order details. Download it as a PDF or Excel file to send to the supplier.</DialogDescription>
          </DialogHeader>
          {showDetail && (() => {
            let parsed: LPOItem[] = [];
            try { parsed = JSON.parse(showDetail.itemsJson || '[]'); } catch {}
            return (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div><span className="text-muted-foreground">Supplier:</span> <span className="font-medium break-words">{showDetail.supplierName}</span></div>
                  <div><span className="text-muted-foreground">Status:</span> <Badge variant="secondary" className={statusColors[showDetail.status || 'draft']}>{showDetail.status}</Badge></div>
                  <div><span className="text-muted-foreground">Date:</span> {showDetail.orderDate ? format(new Date(showDetail.orderDate), 'dd MMM yyyy') : '-'}</div>
                  <div><span className="text-muted-foreground">Expected:</span> {showDetail.expectedDeliveryDate ? format(new Date(showDetail.expectedDeliveryDate), 'dd MMM yyyy') : '-'}</div>
                </div>
                <div className="border border-border rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead><tr className="bg-muted/50 text-muted-foreground text-xs">
                      <th className="text-left p-2">Product</th><th className="text-right p-2">Qty</th><th className="text-right p-2">Price</th><th className="text-right p-2">Total</th><th className="text-center p-2">✓</th>
                    </tr></thead>
                    <tbody>
                      {parsed.map(item => (
                        <tr key={item.productId} className="border-t border-border">
                          <td className="p-2 break-words whitespace-normal">{item.productName}</td>
                          <td className="p-2 text-right">{item.quantity}</td>
                          <td className="p-2 text-right">{fmt(item.unitPrice)}</td>
                          <td className="p-2 text-right">{fmt(item.unitPrice * item.quantity)}</td>
                          <td className="p-2 text-center">{item.verified ? `✓ ${item.verifiedQty}` : '-'}</td>
                        </tr>
                      ))}
                      {!!showDetail.courierFee && <tr className="border-t border-border"><td className="p-2" colSpan={3}>Courier fee</td><td className="p-2 text-right">{fmt(showDetail.courierFee)}</td><td /></tr>}
                    </tbody>
                  </table>
                </div>
                {showDetail.notes && <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg break-words">{showDetail.notes}</p>}
                <DialogFooter className="items-center">
                  <span className="sm:mr-auto text-lg font-bold text-primary">Total {fmt(showDetail.totalAmount)}</span>
                  <Button variant="outline" onClick={() => handleDownloadPdf(showDetail)}><FileText className="w-4 h-4 mr-1" /> PDF</Button>
                  <Button variant="outline" onClick={() => handleDownloadExcel(showDetail)}><FileSpreadsheet className="w-4 h-4 mr-1" /> Excel</Button>
                </DialogFooter>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
}
