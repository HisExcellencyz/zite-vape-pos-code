import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';

export const revokeInvite = signedInFn({
  method: 'POST',
  description: 'Cancel a pending user invitation',
})
  .validator(z.object({ email: z.string() }))
  .handler(async ({ data: input, context }) => {
    const settings = await zite.businessSettings.findOne({});
    if (!settings) return { success: true };
    let cfg: any = {};
    try { if (settings.customFields) cfg = JSON.parse(settings.customFields); } catch {}

    let allowed = (cfg.ownerIds || []).includes(context.user.id);
    if (!allowed) {
      const roleId = cfg.userRoles?.[context.user.id];
      if (roleId) {
        const role = await zite.roles.findOne({ id: roleId });
        let p: any = {};
        try { p = JSON.parse(role?.permissions || '{}'); } catch {}
        allowed = p?.users?.edit === true || (role?.roleName || '').toLowerCase().includes('admin');
      }
    }
    if (!allowed) throw new Error('You do not have permission to manage users');

    if (cfg.pendingInvites) delete cfg.pendingInvites[input.email.toLowerCase()];
    await zite.businessSettings.update({
      id: settings.id,
      record: { customFields: JSON.stringify(cfg) },
    });
    return { success: true };
  });