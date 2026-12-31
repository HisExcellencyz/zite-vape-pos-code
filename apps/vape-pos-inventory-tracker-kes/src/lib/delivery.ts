import { getSettings } from '../functions/getSettings.functions';
import { saveSettings } from '../functions/saveSettings.functions';

/** `fee` is this rider's default Rider Fee per order (KES). Not set = the usual one: the outlet's Rider Fee for 3PL riders, 0 for own riders. */
export interface Rider { id: string; name: string; phone?: string; notes?: string; fee?: number; }
export interface Riders { threePl: Rider[]; own: Rider[]; }
export type RiderType = 'threePl' | 'own';

export const DEFAULT_DELIVERY_FEE = 199;
/** Default rider fee per order (KES). It can be changed on each POS order. */
export const DEFAULT_RIDER_FEE = 340;
/** The Rider Fee an order starts with: the chosen rider's own default, else the usual one. It can still be changed on the order. */
export const riderFeeFor = (rider: { type: RiderType; fee?: number } | null | undefined, outletFee: number) =>
  rider?.fee ?? (rider?.type === 'own' ? 0 : outletFee);
export const DELIVERY_FEE_PREFIX = 'Delivery fee';
export const RIDER_LABELS: Record<RiderType, string> = { threePl: '3PL Riders', own: 'Own Riders' };
const SHORT: Record<RiderType, string> = { threePl: '3PL', own: 'Own' };

/** Delivery fees are stored as Other Income entries whose description starts with this prefix. */
export const isDeliveryFeeIncome = (i: { description?: string }) => (i.description || '').startsWith(DELIVERY_FEE_PREFIX);

/** Text saved in a sale's notes so the rider can be shown later. */
export const riderNote = (type: RiderType, name: string) => `Rider (${SHORT[type]}): ${name}`;

/** Reads "Rider (3PL): Name" back out of a notes string. Returns '' when none. */
export function parseRider(notes?: string | null): string {
  const m = /Rider \((3PL|Own)\): ([^|]+)/.exec(notes || '');
  return m ? `${m[2].trim()} (${m[1]})` : '';
}

export const newRiderId = () => `r_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

/** Riders are shared by every outlet and kept in the app settings record. */
export async function loadRiders(): Promise<Riders> {
  const res = await getSettings({ data: {} });
  const s = res.settings as any;
  let cfg: any = {};
  try { cfg = s?.customFields ? JSON.parse(s.customFields) : {}; } catch {}
  return {
    threePl: Array.isArray(cfg.riders?.threePl) ? cfg.riders.threePl : [],
    own: Array.isArray(cfg.riders?.own) ? cfg.riders.own : [],
  };
}

export async function persistRiders(riders: Riders) {
  const res = await getSettings({ data: {} });
  const s = res.settings as any;
  await saveSettings({ data: {
    id: s?.id,
    businessName: s?.businessName || 'Uptown Vapes',
    customFields: JSON.stringify({ riders }),
  } });
}