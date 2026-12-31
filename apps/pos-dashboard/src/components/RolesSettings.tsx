import { Fragment, useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Checkbox } from '@project/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { getFruitRoles, saveFruitRoles } from '../functions/fruitSettings.functions';
import { ACTIONS, AREA_GROUPS, AREA_LABELS, FruitRole, normalizePerms } from '../lib/fruitConfig';
import { errMsg } from '../lib/format';

const rolesQuery = { queryKey: ['roles', 'all'], queryFn: () => getFruitRoles() };

export default function RolesSettings({ canEdit }: { canEdit: boolean }) {
  const qc = useQueryClient();
  const { data } = useQuery(rolesQuery);
  const [roles, setRoles] = useState<FruitRole[]>([]);
  const [userRoles, setUserRoles] = useState<Record<string, string>>({});
  const [sel, setSel] = useState('');
  useEffect(() => { if (data) { setRoles(data.roles); setUserRoles(data.userRoles); setSel(s => s || data.roles[0]?.id || ''); } }, [data]);
  const save = useMutation({
    mutationFn: () => saveFruitRoles({ data: { roles, userRoles } }),
    onSuccess: () => { toast.success('Roles saved'); return qc.invalidateQueries({ queryKey: ['roles'] }); },
    onError: e => toast.error(errMsg(e)),
  });
  if (!data) return <p className="text-sm text-muted-foreground">Loading…</p>;
  const role = roles.find(r => r.id === sel);
  const setRole = (patch: Partial<FruitRole>) => setRoles(rs => rs.map(r => (r.id === sel ? { ...r, ...patch } : r)));
  const toggle = (a: string, ac: string, v: boolean) => role && setRole({ perms: { ...role.perms, [a]: { ...role.perms[a], [ac]: v } } });
  const addRole = () => { const id = `role_${Date.now()}`; setRoles(rs => [...rs, { id, name: 'New role', perms: normalizePerms() }]); setSel(id); };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border bg-card p-5 shadow-sm">
        <p className="mb-1 font-semibold">Team members</p>
        <p className="mb-3 text-xs text-muted-foreground">People without a role have full access. Roles named “Admin” always have full access.</p>
        <div className="divide-y">
          {data.users.map(u => (
            <div key={u.id} className="flex flex-wrap items-center gap-3 py-2">
              <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{u.name}</p><p className="truncate text-xs text-muted-foreground">{u.email}</p></div>
              <Select disabled={!canEdit} value={userRoles[u.id] || 'none'} onValueChange={v => setUserRoles(m => { const n = { ...m }; if (v === 'none') delete n[u.id]; else n[u.id] = v; return n; })}>
                <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="none">Full access</SelectItem>{roles.map(r => <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-xl border bg-card p-5 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {roles.map(r => <Button key={r.id} size="sm" variant={r.id === sel ? 'default' : 'outline'} onClick={() => setSel(r.id)}>{r.name}</Button>)}
          {canEdit && <Button size="sm" variant="ghost" onClick={addRole}><Plus className="mr-1 h-3 w-3" />Role</Button>}
        </div>
        {role ? (
          <>
            <div className="mb-3 flex gap-2">
              <Input value={role.name} disabled={!canEdit} onChange={e => setRole({ name: e.target.value })} className="max-w-xs" />
              {canEdit && <Button variant="ghost" size="icon" onClick={() => { setRoles(rs => rs.filter(r => r.id !== sel)); setSel(''); }}><Trash2 className="h-4 w-4" /></Button>}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr><th className="p-2 text-left">Page and tab</th>{ACTIONS.map(a => <th key={a} className="p-2 capitalize">{a}</th>)}</tr></thead>
                <tbody>{AREA_GROUPS.map(g => (
                  <Fragment key={g.page}>
                    <tr className="border-t bg-secondary/60"><td colSpan={ACTIONS.length + 1} className="p-2 text-xs font-bold uppercase tracking-wide">{g.page}</td></tr>
                    {g.areas.map(a => (
                      <tr key={a} className="border-t"><td className="p-2 pl-5 font-medium">{AREA_LABELS[a]}</td>
                        {ACTIONS.map(ac => <td key={ac} className="p-2 text-center"><Checkbox aria-label={`${AREA_LABELS[a]}: ${ac}`} disabled={!canEdit} checked={role.perms[a]?.[ac] === true} onCheckedChange={v => toggle(a, ac, v === true)} /></td>)}
                      </tr>))}
                  </Fragment>))}</tbody>
              </table>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">“view” shows the tab. A page is in the menu when the role can view at least one of its tabs.</p>
          </>
        ) : <p className="text-sm text-muted-foreground">No roles yet.{canEdit && ' Add one to limit what some people can do.'}</p>}
      </div>
      {canEdit && <Button onClick={() => save.mutate()} disabled={save.isPending}>{save.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save roles</Button>}
    </div>
  );
}
