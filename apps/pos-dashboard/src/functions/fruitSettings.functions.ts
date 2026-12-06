import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { assertFruit, getFruitAccess, saveFruitConfig } from '../lib/fruitAccess.server';

export const getMyFruitAccess = signedInFn({ method: 'GET', description: "The signed-in user's Fruit POS role and permissions" })
  .handler(async ({ context }) => {
    const a = await getFruitAccess(context.user.id);
    return { roleName: a.roleName, full: a.full, perms: a.perms };
  });

export const getFruitSettings = signedInFn({ method: 'GET', description: 'Fruit POS delivery defaults, riders and commission settings' })
  .handler(async ({ context }) => {
    const { cfg } = await getFruitAccess(context.user.id);
    return {
      deliveryFee: cfg.deliveryFee, riderCharge3pl: cfg.riderCharge3pl, riderChargeOwn: cfg.riderChargeOwn,
      commissionPct: cfg.commissionPct, riders: cfg.riders,
    };
  });

const rider = z.object({ id: z.string(), name: z.string().trim().min(1), phone: z.string().optional() });

export const saveFruitSettings = signedInFn({ method: 'POST', description: 'Saves Fruit POS riders, delivery fee, rider charges and commission defaults' })
  .validator(z.object({
    deliveryFee: z.number().min(0), riderCharge3pl: z.number().min(0), riderChargeOwn: z.number().min(0),
    commissionPct: z.number().min(0).max(100),
    riders: z.object({ threePl: z.array(rider), own: z.array(rider) }),
  }))
  .handler(async ({ data, context }) => {
    await assertFruit(context.user.id, 'settings', 'edit');
    await saveFruitConfig(data);
    return { ok: true };
  });

export const getFruitRoles = signedInFn({ method: 'GET', description: 'Fruit POS roles and the team members each is assigned to' })
  .handler(async ({ context }) => {
    const a = await assertFruit(context.user.id, 'users', 'view');
    const { records } = await zite.auth.findAllUsers({ limit: 200 });
    return {
      roles: a.cfg.roles,
      userRoles: a.cfg.userRoles,
      users: records.map(u => ({ id: u.id, name: u.name || u.email, email: u.email })),
    };
  });

const perms = z.record(z.string(), z.record(z.string(), z.boolean()));

export const saveFruitRoles = signedInFn({ method: 'POST', description: 'Saves Fruit POS roles and user role assignments' })
  .validator(z.object({
    roles: z.array(z.object({ id: z.string(), name: z.string().trim().min(1), perms })),
    userRoles: z.record(z.string(), z.string()),
  }))
  .handler(async ({ data, context }) => {
    await assertFruit(context.user.id, 'users', 'edit');
    const ids = new Set(data.roles.map(r => r.id));
    const userRoles = Object.fromEntries(Object.entries(data.userRoles).filter(([, r]) => ids.has(r)));
    // Nobody may lock themselves out of Users & Roles.
    const mine = data.roles.find(r => r.id === userRoles[context.user.id]);
    if (mine && !mine.name.toLowerCase().includes('admin') && !mine.perms.users?.edit) {
      throw new Error('You cannot assign yourself a role without Users & Roles edit access.');
    }
    await saveFruitConfig({ roles: data.roles, userRoles });
    return { ok: true };
  });
