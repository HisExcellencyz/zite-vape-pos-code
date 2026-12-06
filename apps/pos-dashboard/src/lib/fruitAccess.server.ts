import { zite } from 'zitejs/db';
import { ZiteError } from 'zitejs/start';
import { DEFAULT_CONFIG, FruitConfig, fullPermissions, isAdminName, normalizePerms } from './fruitConfig';

// Fruit POS settings live under the "fruit" key of the shared Business Settings record.
export async function loadFruitConfig(): Promise<{ cfg: FruitConfig; settingsId?: string; all: any }> {
  const s = await zite.businessSettings.findOne({});
  let all: any = {};
  try { all = s?.customFields ? JSON.parse(s.customFields) : {}; } catch {}
  const f = all.fruit || {};
  const cfg: FruitConfig = {
    ...DEFAULT_CONFIG, ...f,
    riders: { threePl: f.riders?.threePl || [], own: f.riders?.own || [] },
    roles: Array.isArray(f.roles) ? f.roles : [],
    userRoles: f.userRoles || {},
  };
  return { cfg, settingsId: s?.id, all };
}

export async function saveFruitConfig(patch: Partial<FruitConfig>) {
  // Re-read just before writing so other apps' settings in the same record are kept.
  const { cfg, settingsId, all } = await loadFruitConfig();
  const next = { ...all, fruit: { ...cfg, ...patch } };
  const customFields = JSON.stringify(next);
  if (settingsId) await zite.businessSettings.update({ id: settingsId, record: { customFields } });
  else await zite.businessSettings.create({ record: { businessName: 'Sayari Matunda', customFields } });
  return next.fruit as FruitConfig;
}

/** The business Owner (Student 001): always full access, whatever role is set. */
const OWNER_USER_IDS = ['4ggR8jHOBAStkpWv55Pt66IGxluoW9WV'];
/** The Uptown Vapes account: always Admin (full access). */
const ADMIN_USER_IDS = ['Mmng4EUVUSJeS1SjO3swKgSb6OqINb53'];

/** Team members with no role have full access; a role limits them to its matrix (roles named "admin" are full). */
export async function getFruitAccess(userId: string) {
  const { cfg } = await loadFruitConfig();
  const owner = OWNER_USER_IDS.includes(userId);
  const admin = ADMIN_USER_IDS.includes(userId);
  const role = owner || admin ? undefined : cfg.roles.find(r => r.id === cfg.userRoles[userId]);
  const full = !role || isAdminName(role.name);
  const perms = full ? fullPermissions() : normalizePerms(role.perms);
  return { cfg, roleName: owner ? 'Owner' : admin ? 'Admin' : role?.name || 'Full access', full, perms, can: (a: string, ac: string) => perms[a]?.[ac] === true };
}

export async function assertFruit(userId: string, area: string, action: string) {
  const access = await getFruitAccess(userId);
  if (!access.can(area, action)) throw new ZiteError('FORBIDDEN', 'Your role does not allow this. Ask an administrator to update it.');
  return access;
}
