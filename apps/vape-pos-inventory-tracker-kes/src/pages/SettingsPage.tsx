import { useState, useEffect } from 'react';
import OutletBrandingFields from '../components/OutletBrandingFields';
import { saveBranch } from '../functions/saveBranch.functions';
import { getSales } from '../functions/getSales.functions';
import DashboardPage from './DashboardPage';
import { Card, CardContent, CardHeader, CardTitle } from '@project/components/ui/card';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@project/components/ui/tabs';
import { Switch } from '@project/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@project/components/ui/dialog';
import { Store, Plus, Pencil, Trash2, Check, Truck, Bike, Phone } from 'lucide-react';
import { toast } from 'sonner';
import { useBranch, Branch, autoOn } from '../hooks/useBranch';
import { smallLogo } from '../lib/brand';
import { Rider, Riders, RiderType, RIDER_LABELS, DEFAULT_DELIVERY_FEE, loadRiders, persistRiders, newRiderId } from '../lib/delivery';
import DateRangeFilter, { Range, inRange } from '../components/DateRangeFilter';
import { useTableControls, TableControls, SortTh, FieldDef } from '../components/TableControls';

const DEFAULT_LOGO = 'https://images.fillout.com/orgid-811092/flowpublicid-6hepsbbapu/widgetid-default/xmArbfbmsBwLWSE2d2Et7u/pasted-image-1788367385543-n4ulma8b.png';

import CommissionEditor from '../components/CommissionEditor';
import DatabaseSettings from '../components/DatabaseSettings';
import type { Commission } from '../hooks/useBranch';
import { usePermissions } from '../hooks/usePermissions';
import { Field, FormSection, SubmitButton, useConfirm } from '../components/DialogKit';
import { PageHeader, PhoneFreeze } from '../components/PageFrame';

const defaultIncomes = (): Commission[] => [{ name: 'Delivery Fee', type: 'fixed', value: DEFAULT_DELIVERY_FEE, enabled: true }];

// The standard deductions every outlet carries, in this order.
const STANDARD_DEDUCTIONS: Commission[] = [
  { name: 'Glovo', type: 'percent', value: 11.6, enabled: true },
  { name: 'Rider Fee', type: 'fixed', value: 340, enabled: true },
  { name: 'Promo', type: 'fixed', value: 70, enabled: false },
];
const sameName = (a?: string, b?: string) => (a || '').trim().toLowerCase() === (b || '').trim().toLowerCase();

/** Orders, amount (KES), distance (km) and rider charge (KES, the "Rider Fee" deduction) handled by a rider or a whole category of riders. */
interface Stat { orders: number; amount: number; km: number; charge: number; }
const emptyStat = (): Stat => ({ orders: 0, amount: 0, km: 0, charge: 0 });
const RIDER_NOTE = /Rider \((3PL|Own)\): ([^|]+)/;
const fmtKes = (n: number) => `KES ${Math.round(n).toLocaleString()}`;
const fmtKm = (n: number) => `${(Math.round(n * 10) / 10).toLocaleString()} km`;

/** The Rider Fee deducted on a sale (from its deduction details). */
const riderChargeOf = (details?: string | null) => {
  try {
    const list = details ? JSON.parse(details) : [];
    if (!Array.isArray(list)) return 0;
    return list.reduce((s: number, d: any) => s + (sameName(d?.name, 'Rider Fee') ? Number(d.amount) || 0 : 0), 0);
  } catch { return 0; }
};

/** One row of a rider table: the rider plus their totals for the chosen dates. */
interface RiderRow extends Stat { id: string; name: string; phone?: string; notes?: string; fee: number; rider: Rider; }

const RIDER_FIELDS: FieldDef<RiderRow>[] = [
  { key: 'name', label: 'Name' },
  { key: 'fee', label: 'Default Fee' },
  { key: 'orders', label: 'Orders' },
  { key: 'amount', label: 'Amount' },
  { key: 'km', label: 'Distance' },
  { key: 'charge', label: 'Rider Charge' },
];

export default function SettingsPage() {
  const { can } = usePermissions();
  const { branches, currentBranch, setCurrentBranchId, refresh: refreshBranches } = useBranch();
  const [outletDialogOpen, setOutletDialogOpen] = useState(false);
  const [editingOutlet, setEditingOutlet] = useState<Branch | null>(null);
  const [outletName, setOutletName] = useState('');
  const [outletAddress, setOutletAddress] = useState('');
  const [outletPhone, setOutletPhone] = useState('');
  const [outletTaxId, setOutletTaxId] = useState('');
  const [outletLogoUrl, setOutletLogoUrl] = useState('');
  const [outletCoverUrl, setOutletCoverUrl] = useState('');
  const [outletBadgeUrl, setOutletBadgeUrl] = useState('');
  const [outletPrimary, setOutletPrimary] = useState('');
  const [outletAccent, setOutletAccent] = useState('');
  const [outletIncomes, setOutletIncomes] = useState<Commission[]>(defaultIncomes());
  const [outletIsMain, setOutletIsMain] = useState(false);
  const [outletActive, setOutletActive] = useState(true);
  const [savingOutlet, setSavingOutlet] = useState(false);
  const [outletCommissions, setOutletCommissions] = useState<Commission[]>([]);

  // Delivery riders (shared by every outlet)
  const [riders, setRiders] = useState<Riders>({ threePl: [], own: [] });
  const [riderDialog, setRiderDialog] = useState<{ type: RiderType; id?: string } | null>(null);
  const [rName, setRName] = useState('');
  const [rPhone, setRPhone] = useState('');
  const [rNotes, setRNotes] = useState('');
  const [rFee, setRFee] = useState('');
  const [savingRider, setSavingRider] = useState(false);

  // Delivery statistics (all outlets), filtered by the date range picker
  const [sales, setSales] = useState<any[]>([]);
  const [range, setRange] = useState<Range>({});

  useEffect(() => {
    loadRiders().then(setRiders).catch(() => {});
    getSales({ data: {} }).then(r => setSales(r.sales as any[])).catch(() => {});
  }, []);

  // Per category and per rider (matched by name) totals from the rider noted on each sale.
  const catStats: Record<RiderType, Stat> = { threePl: emptyStat(), own: emptyStat() };
  const riderStats = new Map<string, Stat>();
  for (const s of sales) {
    if (s.status === 'Voided' || !inRange(range, s.saleDate)) continue;
    const m = RIDER_NOTE.exec(s.notes || '');
    if (!m) continue;
    const type: RiderType = m[1] === '3PL' ? 'threePl' : 'own';
    const key = `${type}|${m[2].trim().toLowerCase()}`;
    const amount = Number(s.total) || 0;
    const km = Number(s.deliveryDistanceKm) || 0;
    const charge = riderChargeOf(s.deductionDetails);
    const rs = riderStats.get(key) || emptyStat();
    rs.orders += 1; rs.amount += amount; rs.km += km; rs.charge += charge;
    riderStats.set(key, rs);
    catStats[type].orders += 1; catStats[type].amount += amount; catStats[type].km += km; catStats[type].charge += charge;
  }

  // Rows for the two rider tables (each table has its own search / sort).
  const rowsFor = (type: RiderType): RiderRow[] =>
    riders[type].map(r => {
      const st = riderStats.get(`${type}|${r.name.trim().toLowerCase()}`) || emptyStat();
      return { id: r.id, name: r.name, phone: r.phone, notes: r.notes, fee: r.fee ?? 0, rider: r, ...st };
    });
  const tcThreePl = useTableControls(rowsFor('threePl'), RIDER_FIELDS);
  const tcOwn = useTableControls(rowsFor('own'), RIDER_FIELDS);

  // A new outlet starts with Glovo, Rider Fee and Promo, copied from an existing outlet when it has them.
  const standardDeductions = (): Commission[] =>
    STANDARD_DEDUCTIONS.map(def => {
      for (const b of branches) {
        const found = (b.commissions || []).find(c => sameName(c.name, def.name));
        if (found) return { ...found, enabled: autoOn(found) };
      }
      return { ...def };
    });

  const openNewOutlet = () => {
    setEditingOutlet(null);
    setOutletName(''); setOutletAddress(''); setOutletPhone(''); setOutletTaxId('');
    setOutletLogoUrl(''); setOutletCoverUrl(''); setOutletBadgeUrl(''); setOutletPrimary(''); setOutletAccent(''); setOutletIncomes(defaultIncomes());
    setOutletIsMain(branches.length === 0); setOutletActive(true); setOutletCommissions(standardDeductions());
    setOutletDialogOpen(true);
  };

  const openEditOutlet = (b: Branch) => {
    setEditingOutlet(b);
    setOutletName(b.branchName || '');
    setOutletAddress(b.address || '');
    setOutletPhone(b.phone || '');
    setOutletTaxId(b.taxId || '');
    setOutletLogoUrl(b.logoUrl || '');
    setOutletCoverUrl(b.coverPhotoUrl || '');
    setOutletBadgeUrl(b.badgeUrl || '');
    setOutletPrimary(b.primaryColor || '');
    setOutletAccent(b.accentColor || '');
    setOutletIncomes((b.incomes ?? defaultIncomes()).map(c => ({ ...c, enabled: autoOn(c) })));
    setOutletIsMain(!!b.isMainBranch);
    setOutletActive(b.active !== false);
    setOutletCommissions((b.commissions || []).map(c => ({ ...c, enabled: autoOn(c) })));
    setOutletDialogOpen(true);
  };

  const handleSaveOutlet = async () => {
    if (!outletName.trim()) return toast.error('Outlet name is required');
    if (outletIncomes.some(c => c.name.trim() && (!Number.isFinite(c.value) || c.value < 0))) return toast.error('Enter valid amounts (0 or more) for the incomes');
    setSavingOutlet(true);
    try {
      const res = await saveBranch({ data: {
        id: editingOutlet?.id,
        branchName: outletName.trim(),
        address: outletAddress || undefined,
        phone: outletPhone || undefined,
        taxId: outletTaxId || undefined,
        logoUrl: outletLogoUrl || undefined,
        coverPhotoUrl: outletCoverUrl || undefined,
        badgeUrl: outletBadgeUrl || undefined,
        primaryColor: outletPrimary || undefined,
        accentColor: outletAccent || undefined,
        isMainBranch: outletIsMain,
        active: outletActive,
        incomes: outletIncomes.filter(c => c.name.trim()).map(c => ({ ...c, enabled: autoOn(c) })),
        commissions: outletCommissions.filter(c => c.name.trim() && c.value > 0).map(c => ({ ...c, enabled: autoOn(c) })),
      } });
      toast.success(editingOutlet ? 'Outlet updated' : 'Outlet created');
      setOutletDialogOpen(false);
      await refreshBranches();
      if (!editingOutlet && res.branch) setCurrentBranchId((res.branch as any).id);
    } catch (e: any) {
      toast.error(e.message || 'Failed to save outlet');
    } finally {
      setSavingOutlet(false);
    }
  };

  // ── Delivery riders ──
  const openRider = (type: RiderType, r?: Rider) => {
    setRiderDialog({ type, id: r?.id });
    setRName(r?.name || ''); setRPhone(r?.phone || ''); setRNotes(r?.notes || ''); setRFee(r?.fee === undefined ? '' : String(r.fee));
  };

  const saveRiders = async (next: Riders, msg: string) => {
    setSavingRider(true);
    try {
      await persistRiders(next);
      setRiders(next);
      toast.success(msg);
      return true;
    } catch (e: any) {
      toast.error(e.message || 'Failed to save riders');
      return false;
    } finally {
      setSavingRider(false);
    }
  };

  const handleSaveRider = async () => {
    if (!riderDialog) return;
    if (!rName.trim()) return toast.error('Name is required');
    const fee = rFee.trim() === '' ? undefined : Number(rFee);
    if (fee !== undefined && !(fee >= 0)) return toast.error('Enter the rider fee as a number, e.g. 250');
    const { type, id } = riderDialog;
    const entry: Rider = { id: id || newRiderId(), name: rName.trim(), phone: rPhone.trim() || undefined, notes: rNotes.trim() || undefined, fee };
    const list = id ? riders[type].map(r => (r.id === id ? entry : r)) : [...riders[type], entry];
    const ok = await saveRiders({ ...riders, [type]: list }, id ? 'Rider updated' : 'Rider added');
    if (ok) setRiderDialog(null);
  };

  const confirm = useConfirm();
  const handleDeleteRider = async (type: RiderType, r: Rider) => {
    if (!(await confirm({ title: `Remove ${r.name}?`, description: 'Past sales keep their rider name.', confirmLabel: 'Remove', destructive: true }))) return;
    await saveRiders({ ...riders, [type]: riders[type].filter(x => x.id !== r.id) }, 'Rider removed');
  };

  const statBox = (label: string, value: string, cls: string) => (
    <div className={`rounded-lg border bg-muted/30 px-2 py-1.5 border-l-4 ${cls}`}>
      <p className="text-[10px] text-muted-foreground">{label}</p>
      <p className="text-sm font-bold text-foreground break-words">{value}</p>
    </div>
  );

  const riderCard = (type: RiderType, Icon: any, tc: ReturnType<typeof useTableControls<RiderRow>>) => {
    const cat = catStats[type];
    const showActions = can('settings', 'edit') || can('settings', 'delete');
    return (
      <Card className="bg-card border-border">
        <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
          <CardTitle className="text-base flex items-center gap-2"><Icon className="w-4 h-4 text-primary" /> {RIDER_LABELS[type]}</CardTitle>
          {can('settings', 'create') && <Button size="sm" onClick={() => openRider(type)}><Plus className="w-4 h-4 mr-1" /> Add</Button>}
        </CardHeader>
        <CardContent className="space-y-3">
          {/* Category totals for the chosen dates */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {statBox('Orders', cat.orders.toLocaleString(), 'border-l-pink-500')}
            {statBox('Amount', fmtKes(cat.amount), 'border-l-amber-500')}
            {statBox('Distance', fmtKm(cat.km), 'border-l-sky-500')}
            {statBox('Rider Charge', fmtKes(cat.charge), 'border-l-emerald-500')}
          </div>

          {riders[type].length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">No {RIDER_LABELS[type].toLowerCase()} added yet.</p>
          ) : (
            <>
              {/* Search by Name, Default Fee, Orders, Amount, Distance or Rider Charge, and sort */}
              <TableControls c={tc} />
              <div className="overflow-auto max-h-[420px] rounded-lg border border-border">
                <table className="w-full text-xs">
                  <thead className="sticky top-0 z-10 bg-card">
                    <tr className="border-b border-border text-muted-foreground bg-card">
                      <SortTh c={tc} k="name" className="text-left">Name</SortTh>
                      <SortTh c={tc} k="fee" className="text-right">Default Fee</SortTh>
                      <SortTh c={tc} k="orders" className="text-right">Orders</SortTh>
                      <SortTh c={tc} k="amount" className="text-right">Amount</SortTh>
                      <SortTh c={tc} k="km" className="text-right">Distance</SortTh>
                      <SortTh c={tc} k="charge" className="text-right">Rider Charge</SortTh>
                      {showActions && <th className="p-3 w-20" />}
                    </tr>
                  </thead>
                  <tbody>
                    {tc.view.length === 0 ? (
                      <tr><td colSpan={showActions ? 7 : 6} className="text-center py-6 text-muted-foreground">No matches</td></tr>
                    ) : tc.view.map(r => (
                      <tr key={r.id} className="border-b border-border last:border-0 hover:bg-muted/30">
                        <td className="p-3 min-w-[110px]">
                          <p className="text-sm font-medium text-foreground break-words whitespace-normal">{r.name}</p>
                          {r.phone && <p className="text-[11px] text-muted-foreground flex items-center gap-1"><Phone className="w-3 h-3" /> {r.phone}</p>}
                          {r.notes && <p className="text-[11px] text-muted-foreground break-words whitespace-normal">{r.notes}</p>}
                        </td>
                        <td className="p-3 text-right whitespace-nowrap">
                          <button type="button" disabled={!can('settings', 'edit')} title={can('settings', 'edit') ? `Change ${r.name}'s default fee` : undefined} onClick={() => openRider(type, r.rider)} className="rounded-md border border-dashed border-border px-2 py-1 enabled:hover:border-primary disabled:border-transparent">
                          {r.rider.fee !== undefined ? <span className="font-semibold text-foreground">{fmtKes(r.rider.fee)}</span>
                            : <span className="text-muted-foreground">{type === 'own' ? 'KES 0' : 'Outlet fee'}</span>}
                          </button>
                        </td>
                        <td className="p-3 text-right text-foreground">{r.orders.toLocaleString()}</td>
                        <td className="p-3 text-right text-foreground whitespace-nowrap">{fmtKes(r.amount)}</td>
                        <td className="p-3 text-right text-foreground whitespace-nowrap">{fmtKm(r.km)}</td>
                        <td className="p-3 text-right font-semibold text-accent whitespace-nowrap">{fmtKes(r.charge)}</td>
                        {showActions && (
                          <td className="p-3">
                            <div className="flex justify-end gap-0.5">
                              {can('settings', 'edit') && <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => openRider(type, r.rider)}><Pencil className="w-3.5 h-3.5" /></Button>}
                              {can('settings', 'delete') && <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-destructive" onClick={() => handleDeleteRider(type, r.rider)}><Trash2 className="w-3.5 h-3.5" /></Button>}
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    );
  };

  const incomeChip = (b: Branch) => {
    const inc = (b.incomes ?? [])[0];
    if (!inc) return null;
    return (
      <span className="px-2 py-0.5 rounded-full bg-secondary/10 text-secondary">
        {inc.name} {inc.type === 'percent' ? `${inc.value}%` : `KES ${(inc.value || 0).toLocaleString()}`}
      </span>
    );
  };

  return (
    <div className="p-6 space-y-6">
      <PageHeader subtitle="Manage your outlets, business overview and delivery" />

      <Tabs defaultValue="outlets">
        <TabsList className="bg-muted max-w-full justify-start overflow-x-auto">
          <TabsTrigger value="outlets">Outlets</TabsTrigger>
          <TabsTrigger value="business">Business Overview</TabsTrigger>
          <TabsTrigger value="delivery">Delivery</TabsTrigger>
          <TabsTrigger value="database">Database</TabsTrigger>
        </TabsList>

        <TabsContent value="outlets" className="mt-4 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <p className="text-sm text-muted-foreground max-w-xl">
              Each outlet is independent, with its own name, address, logo and cover photo — there's no shared
              business name across outlets. Switch between them from the sidebar, and the Dashboard can be
              filtered to a single outlet at a time. Suppliers, customers and addresses are shared by all outlets.
            </p>
            {can('settings', 'create') && <Button size="sm" onClick={openNewOutlet}><Plus className="w-4 h-4 mr-1" /> Add Outlet</Button>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {branches.map(b => (
              <Card key={b.id} className={`bg-card ${b.id === currentBranch?.id ? 'border-primary' : 'border-border'}`}>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <img src={smallLogo(b.badgeUrl || b.logoUrl) || DEFAULT_LOGO} alt={b.branchName} className="w-12 h-12 rounded-lg bg-black p-1 object-contain shrink-0 border border-border" />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-foreground break-words whitespace-normal leading-snug">{b.branchName}</p>
                      {b.address && <p className="text-xs text-muted-foreground break-words whitespace-normal mt-0.5">{b.address}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap text-xs">
                    {b.isMainBranch && <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary">Main Outlet</span>}
                    {b.active === false && <span className="px-2 py-0.5 rounded-full bg-destructive/10 text-destructive">Inactive</span>}
                    {b.id === currentBranch?.id && <span className="px-2 py-0.5 rounded-full bg-accent/10 text-accent flex items-center gap-1"><Check className="w-3 h-3" /> Active view</span>}
                    {incomeChip(b)}
                  </div>
                  <div className="flex gap-2 pt-1 border-t border-border">
                    <Button variant="outline" size="sm" className="flex-1" onClick={() => setCurrentBranchId(b.id)} disabled={b.id === currentBranch?.id}>
                      <Store className="w-3.5 h-3.5 mr-1" /> Switch here
                    </Button>
                    {can('settings', 'edit') && <Button variant="ghost" size="sm" onClick={() => openEditOutlet(b)}><Pencil className="w-3.5 h-3.5" /></Button>}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Dialog open={outletDialogOpen} onOpenChange={setOutletDialogOpen}>
            <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingOutlet ? 'Edit Outlet' : 'Add Outlet'}</DialogTitle>
                <DialogDescription>Outlet details, branding, and the revenues and deductions added to its POS orders.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <FormSection title="Details">
                  <Field label="Outlet Name" required>
                    <Input value={outletName} onChange={e => setOutletName(e.target.value)} placeholder="e.g. Westlands" />
                  </Field>
                  <Field label="Address">
                    <Input value={outletAddress} onChange={e => setOutletAddress(e.target.value)} placeholder="Physical address" />
                  </Field>
                  <div className="grid grid-cols-2 gap-4">
                    <Field label="Phone">
                      <Input value={outletPhone} onChange={e => setOutletPhone(e.target.value)} placeholder="+254..." />
                    </Field>
                    <Field label="Tax ID">
                      <Input value={outletTaxId} onChange={e => setOutletTaxId(e.target.value)} />
                    </Field>
                  </div>
                </FormSection>
                <FormSection title="Branding" description="The logo and badge show in the menu when this outlet is selected. The app keeps its own colours.">
                  <OutletBrandingFields
                    logoUrl={outletLogoUrl} setLogoUrl={setOutletLogoUrl}
                    badgeUrl={outletBadgeUrl} setBadgeUrl={setOutletBadgeUrl}
                  />
                  <Field label="Cover Photo URL">
                    <Input value={outletCoverUrl} onChange={e => setOutletCoverUrl(e.target.value)} placeholder="https://example.com/cover.jpg" />
                    {outletCoverUrl && (
                      <img src={outletCoverUrl} alt="Cover preview" className="mt-2 w-full h-24 rounded-lg object-cover border border-border" onError={e => (e.currentTarget.style.display = 'none')} />
                    )}
                  </Field>
                </FormSection>
                <CommissionEditor
                  title="Incomes & Revenues"
                  namePlaceholder="e.g. Delivery Fee"
                  description="Charged on top of the order. The first one is the Delivery Fee. Switched-on items are added automatically to every POS order and can be switched off per order. Names show on the POS cart."
                  value={outletIncomes}
                  onChange={setOutletIncomes}
                />
                <CommissionEditor
                  title="Commissions & Deductions"
                  namePlaceholder="e.g. Glovo"
                  description="Glovo, Rider Fee and Promo come with every outlet. Switched-on items are deducted automatically on every POS order and can be switched off per order. Names show on the POS cart."
                  value={outletCommissions}
                  onChange={setOutletCommissions}
                />
                <div className="rounded-lg border border-border p-3 space-y-3">
                  <div className="flex items-center gap-3">
                    <Switch id="outlet-main" checked={outletIsMain} onCheckedChange={setOutletIsMain} />
                    <Label htmlFor="outlet-main" className="text-sm font-normal">Set as the main outlet (default view)</Label>
                  </div>
                  <div className="flex items-center gap-3">
                    <Switch id="outlet-active" checked={outletActive} onCheckedChange={setOutletActive} />
                    <Label htmlFor="outlet-active" className="text-sm font-normal">Active</Label>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOutletDialogOpen(false)}>Cancel</Button>
                <SubmitButton onClick={handleSaveOutlet} busy={savingOutlet} disabled={!outletName.trim()}>{editingOutlet ? 'Save changes' : 'Create Outlet'}</SubmitButton>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </TabsContent>

        <TabsContent value="database" className="mt-4"><DatabaseSettings canEdit={can('settings', 'edit')} /></TabsContent>

        <TabsContent value="business" className="mt-4 -mx-6">
          <DashboardPage scope="business" />
        </TabsContent>

        <TabsContent value="delivery" className="mt-4 space-y-4">
          <p className="text-sm text-muted-foreground max-w-2xl">
            Riders added here are shared by every outlet. At POS, the cashier picks which 3PL or own rider is handling an order.
            Give each rider a default fee and the POS fills it in as the Rider Fee when that rider is picked; it can still be changed on the order.
            The delivery fee per order is set for each outlet under Outlets, in Incomes &amp; Revenues.
            Orders, amounts, distances and rider charges (the Rider Fee deduction) below cover all outlets for the dates you pick.
          </p>

          {/* Date picker: presets (Today, Yesterday, 7 days, 30 days) or a custom start and end date */}
          <PhoneFreeze kind="dates"><DateRangeFilter value={range} onChange={setRange} /></PhoneFreeze>

          <div className="grid grid-cols-1 min-[1700px]:grid-cols-2 gap-4">
            {riderCard('threePl', Truck, tcThreePl)}
            {riderCard('own', Bike, tcOwn)}
          </div>

          <Dialog open={!!riderDialog} onOpenChange={o => { if (!o) setRiderDialog(null); }}>
            <DialogContent className="sm:max-w-sm">
              <DialogHeader>
                <DialogTitle>{riderDialog?.id ? 'Edit' : 'Add'} {riderDialog?.type === 'threePl' ? '3PL Rider' : 'Own Rider'}</DialogTitle>
                <DialogDescription>Riders are shared by every outlet and picked per order on the POS.</DialogDescription>
              </DialogHeader>
              <div className="space-y-3">
                <Field label="Name" required><Input value={rName} onChange={e => setRName(e.target.value)} placeholder={riderDialog?.type === 'threePl' ? 'e.g. Sendy, Glovo or rider name' : 'Rider name'} /></Field>
                <Field label="Default rider fee (KES per order)">
                  <Input type="number" min={0} inputMode="decimal" value={rFee} onChange={e => setRFee(e.target.value)} placeholder={riderDialog?.type === 'own' ? '0' : "The outlet's Rider Fee"} />
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Filled in on the POS when this rider is picked. Leave it empty to use {riderDialog?.type === 'own' ? 'KES 0' : "the outlet's Rider Fee"}.
                  </p>
                </Field>
                <Field label="Phone"><Input value={rPhone} onChange={e => setRPhone(e.target.value)} placeholder="+254..." /></Field>
                <Field label="Notes"><Input value={rNotes} onChange={e => setRNotes(e.target.value)} placeholder="Optional" /></Field>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setRiderDialog(null)}>Cancel</Button>
                <SubmitButton onClick={handleSaveRider} busy={savingRider} disabled={!rName.trim()}>{riderDialog?.id ? 'Save changes' : 'Add rider'}</SubmitButton>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </TabsContent>
      </Tabs>
    </div>
  );
}
