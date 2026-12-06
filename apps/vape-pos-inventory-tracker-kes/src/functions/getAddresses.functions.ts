import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { normalizeAddrType } from '../lib/addressTypes';

export const getAddresses = signedInFn({
  method: 'GET',
  description: 'List saved locations. Types are normalised to supplier / storage / pickup / dropoff / startend; Supplier locations include their supplier and Storage locations include their storage.',
})
  .validator(z.object({
    type: z.string().optional(),
    supplierId: z.string().optional(),
    storageId: z.string().optional(),
  }))
  .handler(async ({ data: input }): Promise<any> => {
    const { records } = await zite.addresses.findAll({ limit: 500 });

    const settings = await zite.businessSettings.findOne({});
    let cfg: any = {};
    try { if (settings?.customFields) cfg = JSON.parse(settings.customFields); } catch {}
    const links: Record<string, string> = cfg.addressSuppliers || {};
    const storageLinks: Record<string, string> = cfg.addressStorages || {};
    const storageNames = new Map<string, string>((Array.isArray(cfg.storages) ? cfg.storages : []).map((s: any) => [s.id, s.name || '']));

    const { records: suppliers } = await zite.suppliers.findAll({ limit: 2000 });
    const names = new Map(suppliers.map(s => [s.id, s.supplierName || '']));

    let addresses = records.map(a => {
      const type = normalizeAddrType(a.type);
      const supplierId = type === 'supplier' ? links[a.id] || null : null;
      const storageId = type === 'storage' && storageNames.has(storageLinks[a.id]) ? storageLinks[a.id] : null;
      return {
        ...a,
        type,
        supplierId,
        supplierName: supplierId ? names.get(supplierId) || '' : '',
        storageId,
        storageName: storageId ? storageNames.get(storageId) || '' : '',
      };
    });

    if (input.type) {
      const want = normalizeAddrType(input.type);
      addresses = addresses.filter(a => a.type === want);
    }
    if (input.supplierId) addresses = addresses.filter(a => a.supplierId === input.supplierId);
    if (input.storageId) addresses = addresses.filter(a => a.storageId === input.storageId);

    return { addresses };
  });