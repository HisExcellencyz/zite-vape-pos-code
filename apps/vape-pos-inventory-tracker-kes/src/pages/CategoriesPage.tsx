import { useState, useEffect } from 'react';
import { getCategories } from '../functions/getCategories.functions';
import { saveCategory } from '../functions/saveCategory.functions';
import { deleteRecord } from '../functions/deleteRecord.functions';
import { bulkUpdateCategories } from '../functions/bulkUpdateCategories.functions';
import { bulkDeleteRecords } from '../functions/bulkDeleteRecords.functions';
import { Card, CardContent } from '@project/components/ui/card';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { Badge } from '@project/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@project/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@project/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { Switch } from '@project/components/ui/switch';
import { Textarea } from '@project/components/ui/textarea';
import { Search, Plus, Pencil, Trash2, FolderTree, CheckSquare, FolderOpen, CornerDownRight, ArrowUp } from 'lucide-react';
import { toast } from 'sonner';
import ViewToggle, { useViewMode } from '../components/ViewToggle';
import { buildCategoryTree, flattenCategories } from '../components/CategoryRibbon';
import { usePermissions } from '../hooks/usePermissions';
import { Field, SubmitButton, DESTRUCTIVE } from '../components/DialogKit';
import { SearchInput, matchesQuery } from '@project/components/search';

interface Category {
  id: string;
  categoryName?: string;
  description?: string;
  active?: boolean;
  /** Set for sub-categories (any depth): the id of the category they sit under. */
  parentId?: string | null;
}

const NO_PARENT = '__none__';

export default function CategoriesPage() {
  const { can } = usePermissions();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [viewMode, setViewMode] = useViewMode('categories', 'grid');

  // Subcategories dialog (opened from a category's "Subcategories" button)
  const [subsForId, setSubsForId] = useState<string | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [active, setActive] = useState(true);
  const [parentId, setParentId] = useState<string>(NO_PARENT);

  // Bulk create
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState('');

  // Bulk selection / actions (main categories only)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showBulkCat, setShowBulkCat] = useState(false);
  const [bulkCatAction, setBulkCatAction] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await getCategories({ data: {} });
      setCategories(res.categories as Category[]);
    } catch { toast.error('Failed to load categories'); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const tree = buildCategoryTree(categories);
  const kidsOf = (id: string) => tree.kids.get(id) || [];
  const kidCount = (id: string) => kidsOf(id).length;
  const subsFor = subsForId ? tree.byId.get(subsForId) : undefined;

  const openNew = (underId?: string) => {
    setEditing(null);
    setName('');
    setDescription('');
    setActive(true);
    setParentId(underId || NO_PARENT);
    setDialogOpen(true);
  };

  const openEdit = (c: Category) => {
    setEditing(c);
    setName(c.categoryName || '');
    setDescription(c.description || '');
    setActive(c.active !== false);
    setParentId(c.parentId && tree.byId.has(c.parentId) ? c.parentId : NO_PARENT);
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!name.trim()) { toast.error('Name required'); return; }
    try {
      await saveCategory({ data: {
        id: editing?.id,
        categoryName: name.trim(),
        description: description.trim() || undefined,
        active,
        parentId: parentId === NO_PARENT ? null : parentId,
      } });
      toast.success(editing ? 'Category updated' : parentId !== NO_PARENT ? 'Subcategory created' : 'Category created');
      setDialogOpen(false);
      load();
    } catch (err: any) { toast.error(err.message || 'Save failed'); }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteRecord({ data: { table: 'categories', id } });
      toast.success('Deleted');
      load();
    } catch { toast.error('Delete failed'); }
  };

  /**
   * One category per line, with ">" between levels, e.g.
   *   E-Liquids
   *   E-Liquids > Salt Nic
   *   E-Liquids > Salt Nic > 20mg
   * Every level on the path is created when it does not exist yet; names that already exist (under the same parent) are skipped.
   */
  const handleBulkCreate = async () => {
    const lines = bulkText.split('\n').map(n => n.trim()).filter(Boolean);
    if (!lines.length) { toast.error('Enter at least one category name'); return; }
    const norm = (s: string) => s.trim().toLowerCase();
    // "parentId|name" -> id for every existing category ("" as the parent of top-level ones)
    const known = new Map<string, string>();
    categories.forEach(c => known.set(`${tree.parentOf.get(c.id) || ''}|${norm(c.categoryName || '')}`, c.id));

    let created = 0, skipped = 0, failed = 0;
    for (const line of lines) {
      const parts = line.split('>').map(p => p.trim()).filter(Boolean);
      let parent = '';
      let madeAny = false;
      for (const part of parts) {
        const key = `${parent}|${norm(part)}`;
        let id = known.get(key);
        if (!id) {
          try {
            const res = await saveCategory({ data: { categoryName: part, active: true, parentId: parent || null } });
            id = res.category.id as string;
            known.set(key, id);
            created++;
            madeAny = true;
          } catch { failed++; break; }
        }
        parent = id;
      }
      if (!madeAny) skipped++;
    }

    toast.success(`Created ${created} categories${skipped ? `, ${skipped} already existed` : ''}${failed ? `, ${failed} failed` : ''}`);
    setBulkOpen(false);
    setBulkText('');
    load();
  };

  // Only main categories are listed here. Subcategories (at any depth) live behind each category's "Subs" button.
  // A search keeps a main category when its own name matches or when any category under it matches.
  const q = search.trim();
  const hit = (c: Category) => matchesQuery([c.categoryName], q);
  const deepHit = (id: string) => tree.descendantsOf(id).some(d => { const c = tree.byId.get(d); return !!c && hit(c); });
  const filtered: Category[] = tree.tops.filter(t => !q || hit(t) || deepHit(t.id));
  const subMatchOnly = (t: Category) => !!q && !hit(t) && deepHit(t.id);

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelectedIds(next);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filtered.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map(c => c.id)));
    }
  };

  const handleBulkCatAction = async () => {
    if (selectedIds.size === 0) return toast.error('Select categories first');
    if (!bulkCatAction) return toast.error('Select an action');
    try {
      if (bulkCatAction === 'delete') {
        const res = await bulkDeleteRecords({ data: { table: 'categories', ids: Array.from(selectedIds) } });
        toast.success(`Deleted ${res.deleted} categories`);
      } else {
        await bulkUpdateCategories({ data: { categoryIds: Array.from(selectedIds), action: bulkCatAction as 'activate' | 'deactivate' } });
        toast.success(`Updated ${selectedIds.size} categories`);
      }
      setSelectedIds(new Set());
      setShowBulkCat(false);
      setBulkCatAction('');
      load();
    } catch (err: any) { toast.error(err.message || 'Failed'); }
  };

  const deleteButton = (c: Category, isSub: boolean) => (
    <AlertDialog>
      <AlertDialogTrigger asChild><Button variant="ghost" size="sm" className="text-destructive"><Trash2 className="w-3.5 h-3.5" /></Button></AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {isSub ? 'subcategory' : 'category'}?</AlertDialogTitle>
          <AlertDialogDescription>
            This will remove "{c.categoryName}" permanently.
            {kidCount(c.id) > 0 && <> Its {kidCount(c.id)} subcategor{kidCount(c.id) === 1 ? 'y' : 'ies'} (and everything under them) will be kept; the subcategories become main categories.</>}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction className={DESTRUCTIVE} onClick={() => handleDelete(c.id)}>Delete</AlertDialogAction></AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  /** Buttons on every main category tile / row: add a subcategory, view subcategories, edit, delete. */
  const renderActions = (c: Category) => (
    <div className="flex items-center gap-1 flex-wrap">
      {can('categories', 'create') && (
        <Button variant="outline" size="sm" className="h-7 px-2 text-xs border-secondary/70 hover:border-secondary" title="Create a subcategory under this category" onClick={() => openNew(c.id)}>
          <Plus className="w-3.5 h-3.5 mr-1" /> Subcategory
        </Button>
      )}
      <Button variant="outline" size="sm" className="h-7 px-2 text-xs border-accent/70 hover:border-accent" title="View the subcategories of this category" onClick={() => setSubsForId(c.id)}>
        <FolderOpen className="w-3.5 h-3.5 mr-1" /> Subs ({kidCount(c.id)})
      </Button>
      <div className="flex items-center ml-auto">
        {can('categories', 'edit') && <Button variant="ghost" size="sm" onClick={() => openEdit(c)}><Pencil className="w-3.5 h-3.5" /></Button>}
        {can('categories', 'delete') && deleteButton(c, false)}
      </div>
    </div>
  );

  // A category can move under any other category except itself and the ones already under it (that would make a loop).
  const parentChoices = flattenCategories(categories).filter(o =>
    !editing || (o.id !== editing.id && !tree.descendantsOf(editing.id).includes(o.id)));
  const subsPath = subsFor ? tree.ancestorsOf(subsFor.id) : [];

  return (
    <div className="p-6 space-y-6">
      <div className="sticky top-0 z-20 -mx-6 -mt-6 px-6 pt-6 pb-4 bg-background border-b border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Categories</h1>
          <p className="text-sm text-muted-foreground">{tree.tops.length} main categories · open a category's Subs to see the levels under it</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <ViewToggle value={viewMode} onChange={setViewMode} />
          {selectedIds.size > 0 && can('categories', 'edit') && (
            <Button variant="outline" size="sm" onClick={() => setShowBulkCat(true)}>
              <CheckSquare className="w-4 h-4 mr-1" /> Bulk Actions ({selectedIds.size})
            </Button>
          )}
          {can('categories', 'create') && <>
            <Button variant="outline" size="sm" onClick={() => setBulkOpen(true)}>
              <FolderTree className="w-4 h-4 mr-1" /> Bulk Create
            </Button>
            <Button size="sm" onClick={() => openNew()}>
              <Plus className="w-4 h-4 mr-1" /> Add Category
            </Button>
          </>}
        </div>
      </div>

      <SearchInput placeholder="Search categories and subcategories..." value={search} onChange={setSearch} className="max-w-sm" />

      {filtered.length > 0 && viewMode === 'grid' && (
        <label className="flex items-center gap-2 text-xs text-muted-foreground select-none w-fit cursor-pointer">
          <input type="checkbox" checked={selectedIds.size === filtered.length} onChange={toggleSelectAll} className="rounded" />
          Select all
        </label>
      )}

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground">No categories found</CardContent></Card>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(c => (
            <Card key={c.id} className={`hover:border-primary/30 transition-colors ${selectedIds.has(c.id) ? 'border-primary' : ''}`}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1 flex items-start gap-2">
                    <input type="checkbox" checked={selectedIds.has(c.id)} onChange={() => toggleSelect(c.id)} className="mt-1 rounded shrink-0" />
                    <div className="min-w-0">
                      <h3 className="font-semibold text-foreground break-words whitespace-normal leading-snug">{c.categoryName}</h3>
                      <p className="text-[11px] text-muted-foreground mt-0.5">{kidCount(c.id)} subcategor{kidCount(c.id) === 1 ? 'y' : 'ies'}</p>
                      {subMatchOnly(c) && <p className="text-[11px] text-accent mt-0.5">Matches a subcategory</p>}
                      {c.description && <p className="text-xs text-muted-foreground mt-1 break-words whitespace-normal">{c.description}</p>}
                    </div>
                  </div>
                  <Badge variant={c.active !== false ? 'default' : 'secondary'} className="shrink-0">
                    {c.active !== false ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
                <div className="mt-3 pt-3 border-t border-border">{renderActions(c)}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="bg-card border-border">
          <CardContent className="p-0">
            <div className="overflow-auto max-h-[65vh]">
              <table className="w-full text-sm">
                <thead className="sticky top-0 z-10 bg-card">
                  <tr className="border-b border-border text-muted-foreground bg-card">
                    <th className="p-3 w-8"><input type="checkbox" checked={selectedIds.size === filtered.length && filtered.length > 0} onChange={toggleSelectAll} className="rounded" /></th>
                    <th className="text-left p-3 font-medium">Name</th>
                    <th className="text-left p-3 font-medium">Description</th>
                    <th className="text-center p-3 font-medium">Subcategories</th>
                    <th className="text-center p-3 font-medium">Status</th>
                    <th className="text-right p-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(c => (
                    <tr key={c.id} className="border-b border-border hover:bg-muted/30">
                      <td className="p-3"><input type="checkbox" checked={selectedIds.has(c.id)} onChange={() => toggleSelect(c.id)} className="rounded" /></td>
                      <td className="p-3 font-medium text-foreground break-words whitespace-normal">
                        {c.categoryName}
                        {subMatchOnly(c) && <span className="ml-2 text-[11px] font-normal text-accent">matches a subcategory</span>}
                      </td>
                      <td className="p-3 text-muted-foreground break-words whitespace-normal max-w-md">{c.description || '-'}</td>
                      <td className="p-3 text-center text-muted-foreground">{kidCount(c.id)}</td>
                      <td className="p-3 text-center">
                        <Badge variant={c.active !== false ? 'default' : 'secondary'}>{c.active !== false ? 'Active' : 'Inactive'}</Badge>
                      </td>
                      <td className="p-3"><div className="flex justify-end">{renderActions(c)}</div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Subcategories of one category */}
      <Dialog open={!!subsFor} onOpenChange={o => { if (!o) setSubsForId(null); }}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 break-words pr-6"><FolderOpen className="w-5 h-5 text-accent shrink-0" /> Subcategories of {subsFor?.categoryName}</DialogTitle>
            <DialogDescription>
              {subsPath.length > 0
                ? <>Inside {subsPath.map(a => a.categoryName).join(' › ')}. Open a subcategory's Subs to go a level deeper.</>
                : <>The categories directly under this main category. Open a subcategory's Subs to go a level deeper.</>}
            </DialogDescription>
          </DialogHeader>
          {subsFor && (
            <div className="space-y-2">
              {subsPath.length > 0 && (
                <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => setSubsForId(subsPath[subsPath.length - 1].id)}>
                  <ArrowUp className="w-3.5 h-3.5 mr-1" /> Up to {subsPath[subsPath.length - 1].categoryName}
                </Button>
              )}
              {kidsOf(subsFor.id).length === 0 ? (
                <p className="text-sm text-muted-foreground py-6 text-center">No subcategories yet.</p>
              ) : kidsOf(subsFor.id).map(k => (
                <div key={k.id} className="flex items-start gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2">
                  <CornerDownRight className="w-3.5 h-3.5 mt-1 text-muted-foreground shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground break-words whitespace-normal">{k.categoryName}</p>
                    {(k as { description?: string }).description && <p className="text-xs text-muted-foreground break-words whitespace-normal">{(k as { description?: string }).description}</p>}
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      <Button variant="outline" size="sm" className="h-6 px-2 text-[11px] border-accent/70" title="Open the subcategories under this one" onClick={() => setSubsForId(k.id)}>
                        <FolderOpen className="w-3 h-3 mr-1" /> Subs ({kidCount(k.id)})
                      </Button>
                      {can('categories', 'create') && (
                        <Button variant="outline" size="sm" className="h-6 px-2 text-[11px] border-secondary/70" title="Create a subcategory under this one" onClick={() => openNew(k.id)}>
                          <Plus className="w-3 h-3 mr-1" /> Subcategory
                        </Button>
                      )}
                    </div>
                  </div>
                  <Badge variant={k.active !== false ? 'default' : 'secondary'} className="shrink-0">{k.active !== false ? 'Active' : 'Inactive'}</Badge>
                  <div className="flex shrink-0">
                    {can('categories', 'edit') && <Button variant="ghost" size="sm" onClick={() => openEdit(k)}><Pencil className="w-3.5 h-3.5" /></Button>}
                    {can('categories', 'delete') && deleteButton(k, true)}
                  </div>
                </div>
              ))}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSubsForId(null)}>Close</Button>
            {subsFor && can('categories', 'create') && (
              <Button onClick={() => openNew(subsFor.id)}><Plus className="w-4 h-4 mr-1" /> Add Subcategory</Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? (editing.parentId ? 'Edit Subcategory' : 'Edit Category') : parentId !== NO_PARENT ? 'Add Subcategory' : 'Add Category'}</DialogTitle>
            <DialogDescription>Categories group SKUs on the POS and in reports. A subcategory sits under another category, and can have subcategories of its own.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Field label="Name" required><Input value={name} onChange={e => setName(e.target.value)} placeholder={parentId !== NO_PARENT ? 'e.g. Salt Nic' : 'e.g. E-Liquids'} /></Field>
            <Field label="Parent category" hint="Pick any category to put this one under it (any number of levels). Subcategories move along with it.">
              <Select value={parentId} onValueChange={setParentId}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value={NO_PARENT}>None (main category)</SelectItem>
                  {parentChoices.map(o => (
                    <SelectItem key={o.id} value={o.id}>{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Description"><Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Optional" rows={3} /></Field>
            <div className="flex items-center gap-3 rounded-lg border border-border p-3">
              <Switch id="cat-active" checked={active} onCheckedChange={setActive} />
              <Label htmlFor="cat-active" className="font-normal">Active (shown on the POS)</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <SubmitButton onClick={handleSave} disabled={!name.trim()}>{editing ? 'Save changes' : 'Create'}</SubmitButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Create Dialog */}
      <Dialog open={bulkOpen} onOpenChange={setBulkOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Bulk Create Categories</DialogTitle>
            <DialogDescription>
              Enter one category per line, with <span className="font-medium text-foreground">&gt;</span> between levels, e.g.
              <span className="font-medium text-foreground"> E-Liquids &gt; Salt Nic &gt; 20mg</span>. Every level is created if it does not
              exist yet, and names that already exist are skipped.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Textarea value={bulkText} onChange={e => setBulkText(e.target.value)} placeholder={"E-Liquids\nE-Liquids > Salt Nic\nE-Liquids > Salt Nic > 20mg\nDisposables\nAccessories > Coils"} rows={8} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBulkOpen(false)}>Cancel</Button>
            <SubmitButton onClick={handleBulkCreate} disabled={!bulkText.trim()}>Create All</SubmitButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Category Actions Dialog */}
      <Dialog open={showBulkCat} onOpenChange={setShowBulkCat}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Bulk Actions ({selectedIds.size} categories)</DialogTitle>
            <DialogDescription>Choose what to do with the selected categories.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Field label="Action" error={bulkCatAction === 'delete' ? `This will permanently delete ${selectedIds.size} categor${selectedIds.size === 1 ? 'y' : 'ies'}.` : undefined}>
            <Select value={bulkCatAction} onValueChange={setBulkCatAction}>
              <SelectTrigger><SelectValue placeholder="Select action" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="activate">Set Active</SelectItem>
                <SelectItem value="deactivate">Set Inactive</SelectItem>
                <SelectItem value="delete">Delete Selected</SelectItem>
              </SelectContent>
            </Select>
            </Field>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowBulkCat(false)}>Cancel</Button>
            {bulkCatAction === 'delete' ? (
              <AlertDialog>
                <AlertDialogTrigger asChild><Button variant="destructive">Delete</Button></AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete {selectedIds.size} categories?</AlertDialogTitle>
                    <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleBulkCatAction} className={DESTRUCTIVE}>Delete</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            ) : (
              <SubmitButton onClick={handleBulkCatAction} disabled={!bulkCatAction}>Apply</SubmitButton>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
