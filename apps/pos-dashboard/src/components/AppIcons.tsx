import type { ReactNode, SVGProps } from 'react';

// Sayari Matunda's own picture icons. Each is drawn in full colour so it can stand alone, without a label, on a phone.
export type AppIcon = (props: SVGProps<SVGSVGElement>) => ReactNode;

const C = { leaf: '#2FA84F', deep: '#14713A', lime: '#A7D948', mango: '#FF9F1C', orange: '#F9701F', berry: '#E63E62', lemon: '#FFD23F', cream: '#FFF6DC', wood: '#C07A3E', bark: '#7C4722', sky: '#39B5D8', ink: '#24452F', white: '#FFFFFF', grape: '#8A5BD6' };

const icon = (children: ReactNode): AppIcon => function Icon(props) {
  return <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" {...props}>{children}</svg>;
};

/** Bar chart whose bars are fruit colours, with a leaf growing off the trend. */
export const DashboardIcon = icon(<>
  <rect x="4" y="6" width="40" height="36" rx="8" fill={C.cream} /><path d="M4 34h40a8 8 0 0 1-8 8H12a8 8 0 0 1-8-8Z" fill={C.lime} />
  <rect x="10" y="24" width="7" height="13" rx="3" fill={C.lemon} /><rect x="20.5" y="18" width="7" height="19" rx="3" fill={C.mango} /><rect x="31" y="21" width="7" height="16" rx="3" fill={C.berry} />
  <path d="M10 19c6 0 8-7 15-6 4 .5 7-1 10-4" stroke={C.deep} strokeWidth="2.6" strokeLinecap="round" /><path d="M33 4c6-2 10 1 10 7-6 1-10-2-10-7Z" fill={C.leaf} /><path d="M35 6l5 4" stroke={C.white} strokeWidth="1.2" strokeLinecap="round" />
</>);

/** Basket of fruit. */
export const PosIcon = icon(<>
  <path d="M10 20C10 9 16 4 24 4s14 5 14 16" stroke={C.bark} strokeWidth="3" strokeLinecap="round" />
  <circle cx="15" cy="18" r="7" fill={C.berry} /><circle cx="25" cy="15.5" r="7.5" fill={C.orange} /><circle cx="34" cy="18.5" r="6.5" fill={C.leaf} />
  <circle cx="13" cy="16" r="1.6" fill={C.white} opacity=".7" /><circle cx="23" cy="12.5" r="1.8" fill={C.white} opacity=".7" /><circle cx="32.5" cy="16" r="1.4" fill={C.white} opacity=".7" />
  <path d="M25 8c0-3 2-5 5-5 0 3-2 5-5 5Z" fill={C.deep} />
  <path d="M4 21h40l-4 19a5 5 0 0 1-5 4H13a5 5 0 0 1-5-4L4 21Z" fill={C.wood} /><path d="M3 19.5h42a2 2 0 0 1 0 5H3a2 2 0 0 1 0-5Z" fill={C.bark} />
  <path d="M7 31h34M9 38h30M16 25l2 18M24 25v18M32 25l-2 18" stroke={C.bark} strokeWidth="1.8" opacity=".55" />
</>);

/** Open crate of produce. */
export const InventoryIcon = icon(<>
  <path d="M12 20c-1-7 3-12 8-13 1 6-1 11-5 14" fill={C.leaf} /><path d="M19 20c0-8 4-13 9-15 3 6 1 12-3 16" fill={C.deep} />
  <path d="M27 21c4-9 9-9 14-7-1 6-6 9-11 9" fill={C.lime} /><path d="M13 22c2-8 12-8 14 0" fill={C.orange} /><circle cx="32" cy="21" r="5" fill={C.berry} />
  <rect x="4" y="21" width="40" height="22" rx="4" fill={C.wood} /><path d="M4 28h40M4 36h40" stroke={C.bark} strokeWidth="2" /><path d="M10 21v22M38 21v22" stroke={C.bark} strokeWidth="3.4" />
  <circle cx="10" cy="25" r="1" fill={C.lemon} /><circle cx="38" cy="25" r="1" fill={C.lemon} /><circle cx="10" cy="40" r="1" fill={C.lemon} /><circle cx="38" cy="40" r="1" fill={C.lemon} />
</>);

/** Delivery truck loaded with fruit. */
export const PurchasesIcon = icon(<>
  <circle cx="10" cy="15" r="5" fill={C.orange} /><circle cx="18" cy="13" r="6" fill={C.leaf} /><circle cx="25" cy="15" r="4.6" fill={C.berry} /><path d="M18 7c1-3 3-4 5-4 0 3-2 4-5 4Z" fill={C.deep} />
  <path d="M3 17h26v18H5a2 2 0 0 1-2-2V17Z" fill={C.wood} /><path d="M3 23h26M3 29h26" stroke={C.bark} strokeWidth="1.8" />
  <path d="M29 20h8l8 8v7H29V20Z" fill={C.mango} /><path d="M33 23h4l5 5h-9v-5Z" fill={C.sky} /><path d="M29 32h16v3H29z" fill={C.orange} />
  <circle cx="13" cy="37" r="5.5" fill={C.ink} /><circle cx="13" cy="37" r="2.2" fill={C.cream} /><circle cx="36" cy="37" r="5.5" fill={C.ink} /><circle cx="36" cy="37" r="2.2" fill={C.cream} />
</>);

/** Weighing scale with a clipboard tick. */
export const StockTakeIcon = icon(<>
  <rect x="6" y="6" width="28" height="37" rx="5" fill={C.wood} /><rect x="9.5" y="10" width="21" height="29.5" rx="2.5" fill={C.cream} /><rect x="14" y="3" width="12" height="7" rx="3" fill={C.deep} />
  <path d="m12.500 17 2 2 3.500-4M12.500 25l2 2 3.500-4M12.500 33l2 2 3.500-4" stroke={C.leaf} strokeWidth="2.300" strokeLinecap="round" strokeLinejoin="round" /><path d="M21 17.500h6M21 25.500h5M21 33.500h3" stroke={C.bark} strokeWidth="2.200" strokeLinecap="round" opacity=".6" />
  <path d="M24 28c0-4 4-6 10-6s10 2 10 6H24Z" fill={C.orange} /><path d="M34 22c0-3 2-5 5-5 0 3-2 5-5 5Z" fill={C.leaf} /><path d="M22 28h24l-2 4H24l-2-4Z" fill={C.ink} /><path d="M27 32h14l3 12H24l3-12Z" fill={C.berry} /><circle cx="34" cy="38" r="4" fill={C.white} /><path d="M34 38l2-2.500" stroke={C.ink} strokeWidth="1.600" strokeLinecap="round" />
</>);

/** Two customers, one holding an apple. */
export const CustomersIcon = icon(<>
  <circle cx="32" cy="15" r="7" fill={C.bark} /><path d="M20 42c0-11 5-17 12-17s12 6 12 17H20Z" fill={C.mango} /><path d="M25 13c3 0 5-1 6-3 2 2 5 3 8 3a7 7 0 0 0-14 0Z" fill={C.ink} />
  <circle cx="17" cy="17" r="8" fill={C.wood} /><path d="M8.500 17C8 9 13 6 17 6s9 3 8.500 11c-2-1-3-3-4-5-3 3-8 4-13 5Z" fill={C.ink} /><path d="M3 44c0-12 6-17 14-17s14 5 14 17H3Z" fill={C.leaf} />
  <circle cx="23.500" cy="36" r="5.500" fill={C.berry} /><path d="M23.500 31c0-3 2-4 4-4 0 3-2 4-4 4Z" fill={C.lime} /><circle cx="21.800" cy="34.500" r="1.200" fill={C.white} opacity=".8" />
</>);

/** Till receipt with a coin. */
export const SalesIcon = icon(<>
  <path d="M8 5l4 3 4-3 4 3 4-3 4 3 4-3v37l-4-3-4 3-4-3-4 3-4-3-4 3V5Z" fill={C.cream} /><path d="M8 5l4 3 4-3 4 3 4-3 4 3 4-3v7H8V5Z" fill={C.leaf} />
  <path d="M13 18h14M13 24h9M13 30h7" stroke={C.ink} strokeWidth="2.400" strokeLinecap="round" opacity=".65" /><circle cx="33" cy="32" r="11" fill={C.mango} /><circle cx="33" cy="32" r="8" fill={C.lemon} />
  <path d="M30 27v10M36 27l-5.500 5 5.500 5" stroke={C.bark} strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" />
</>);

/** Bin with a banana skin and a sad apple core. */
export const SpoilageIcon = icon(<>
  <path d="M15 14c-2-7 3-10 6-10-1 4 0 7 3 10" fill={C.lemon} /><path d="M22 14c0-6 5-9 11-7-2 2-4 5-4 8" fill={C.mango} /><path d="M30 5l3 3" stroke={C.bark} strokeWidth="2" strokeLinecap="round" />
  <rect x="6" y="13" width="36" height="6" rx="3" fill={C.deep} /><path d="M9 19h30l-3 22a4 4 0 0 1-4 3H16a4 4 0 0 1-4-3L9 19Z" fill={C.leaf} />
  <path d="M19 25c3 2 7 2 10 0-2 4-2 8 0 12-3-2-7-2-10 0 2-4 2-8 0-12Z" fill={C.cream} /><path d="M24 25v-3" stroke={C.bark} strokeWidth="2" strokeLinecap="round" /><path d="M23 30v2M25.500 30v2" stroke={C.bark} strokeWidth="1.600" strokeLinecap="round" />
  <path d="M14 23l1.500 16M34 23l-1.500 16" stroke={C.deep} strokeWidth="2" strokeLinecap="round" opacity=".6" />
</>);

/** Report page with a pie made of orange slices. */
export const ReportsIcon = icon(<>
  <path d="M8 4h21l11 11v27a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z" fill={C.cream} /><path d="M29 4l11 11H31a2 2 0 0 1-2-2V4Z" fill={C.lime} /><path d="M10 12h13M10 17h9" stroke={C.ink} strokeWidth="2.200" strokeLinecap="round" opacity=".6" />
  <circle cx="22.500" cy="31" r="10.500" fill={C.orange} /><circle cx="22.500" cy="31" r="8.300" fill={C.lemon} /><path d="M22.500 31V22.700M22.500 31l7.200-4.100M22.500 31l7.200 4.100M22.500 31v8.300M22.500 31l-7.200 4.100M22.500 31l-7.200-4.100" stroke={C.orange} strokeWidth="1.700" /><path d="M22.500 31V20.500A10.500 10.500 0 0 1 33 31H22.500Z" fill={C.berry} />
</>);

/** Gear with a sprout in the middle. */
export const SettingsIcon = icon(<>
  <path d="M20 3h8l1.200 5.200 4.300 1.800L38 7.300l5.400 5.400-2.600 4.500 1.700 4.300L45 23v6l-2.500 1.300-1.700 4.300 2.600 4.500L38 44.500 33.500 42l-4.300 1.800L28 46h-8l-1.200-2.200-4.300-1.800L10 44.500l-5.400-5.400 2.600-4.500-1.700-4.300L3 29v-6l2.500-1.500 1.700-4.300-2.600-4.500L10 7.300l4.500 2.700 4.300-1.800L20 3Z" fill={C.deep} />
  <circle cx="24" cy="25.500" r="12" fill={C.cream} /><path d="M24 34V24" stroke={C.leaf} strokeWidth="2.600" strokeLinecap="round" /><path d="M24 26c-6 0-8-3-8-7 5 0 8 2 8 7Z" fill={C.leaf} /><path d="M24 24c0-5 3-7 8-7 0 5-3 7-8 7Z" fill={C.lime} /><path d="M18 34h12" stroke={C.wood} strokeWidth="2.600" strokeLinecap="round" />
</>);

/** Jam jar: data preserved for later. */
export const ArchiveIcon = icon(<>
  <rect x="11" y="4" width="26" height="8" rx="3" fill={C.berry} /><path d="M14 4v8M19 4v8M24 4v8M29 4v8M34 4v8" stroke={C.white} strokeWidth="1.400" opacity=".5" />
  <path d="M12 12h24c4 3 5 6 5 10v16a6 6 0 0 1-6 6H13a6 6 0 0 1-6-6V22c0-4 1-7 5-10Z" fill={C.sky} opacity=".45" /><path d="M7 24h34v14a6 6 0 0 1-6 6H13a6 6 0 0 1-6-6V24Z" fill={C.orange} />
  <rect x="13" y="25" width="22" height="14" rx="2.500" fill={C.cream} /><path d="M13 29.700h22M13 34.300h22M20.300 25v14M27.700 25v14" stroke={C.leaf} strokeWidth="1.800" /><path d="M12 17v4" stroke={C.white} strokeWidth="2.200" strokeLinecap="round" />
</>);

/** Bell shaped like a pear. */
export const BellIcon = icon(<>
  <path d="M24 8c0-4 3-6 7-6 0 4-3 6-7 6Z" fill={C.leaf} /><path d="M24 6c5 0 7 4 8 9 1 6 8 9 8 17 0 3-3 5-6 5H14c-3 0-6-2-6-5 0-8 7-11 8-17 1-5 3-9 8-9Z" fill={C.mango} />
  <path d="M8.500 29.500h31c.4 1 .5 1.700.5 2.500 0 3-3 5-6 5H14c-3 0-6-2-6-5 0-.8.100-1.600.5-2.500Z" fill={C.orange} /><path d="M18 40h12a6 6 0 0 1-12 0Z" fill={C.bark} /><path d="M18 16c-1 4-4 6-5 10" stroke={C.white} strokeWidth="2.200" strokeLinecap="round" opacity=".7" />
</>);

/** Four fruit tiles: everything else. */
export const MoreIcon = icon(<>
  <rect x="5" y="5" width="17" height="17" rx="6" fill={C.leaf} /><rect x="26" y="5" width="17" height="17" rx="6" fill={C.mango} /><rect x="5" y="26" width="17" height="17" rx="6" fill={C.berry} /><rect x="26" y="26" width="17" height="17" rx="6" fill={C.grape} />
  <path d="M13.500 18v-6M13.500 13c-3 0-4-2-4-4 3 0 4 1 4 4Z" stroke={C.white} strokeWidth="1.800" strokeLinecap="round" /><circle cx="34.500" cy="13.500" r="4" stroke={C.white} strokeWidth="1.800" /><path d="M10 34.500h7M13.500 31v7" stroke={C.white} strokeWidth="2" strokeLinecap="round" /><circle cx="32" cy="34.500" r="2.300" fill={C.white} /><circle cx="37.500" cy="34.500" r="2.300" fill={C.white} />
</>);

/** Coins stacked beside a leaf: money in stock. */
export const ValueIcon = icon(<>
  <ellipse cx="19" cy="37" rx="14" ry="6" fill={C.orange} /><ellipse cx="19" cy="34" rx="14" ry="6" fill={C.lemon} /><ellipse cx="19" cy="28" rx="14" ry="6" fill={C.orange} /><ellipse cx="19" cy="25" rx="14" ry="6" fill={C.lemon} /><ellipse cx="19" cy="25" rx="8.500" ry="3.300" fill={C.mango} />
  <path d="M27 20C26 9 33 4 44 4c1 11-5 17-17 16Z" fill={C.leaf} /><path d="M27 20 39 9" stroke={C.lime} strokeWidth="2" strokeLinecap="round" />
</>);

/** Wallet with notes: money coming in. */
export const RevenueIcon = icon(<>
  <path d="M10 14 32 5l4 10" fill={C.lime} /><path d="M14 15 34 9l3 7" fill={C.leaf} /><rect x="4" y="14" width="40" height="29" rx="6" fill={C.wood} /><path d="M4 21h40" stroke={C.bark} strokeWidth="2" /><rect x="29" y="24" width="15" height="11" rx="4" fill={C.bark} /><circle cx="35" cy="29.500" r="2.600" fill={C.lemon} />
</>);

/** Alarm triangle on an empty crate. */
export const LowStockIcon = icon(<>
  <rect x="4" y="27" width="40" height="16" rx="4" fill={C.wood} /><path d="M4 35h40M11 27v16M37 27v16" stroke={C.bark} strokeWidth="2.400" /><path d="M21 6a3.500 3.500 0 0 1 6 0l10 18a3.500 3.500 0 0 1-3 5H14a3.500 3.500 0 0 1-3-5L21 6Z" fill={C.lemon} /><path d="M24 12v8" stroke={C.berry} strokeWidth="3.400" strokeLinecap="round" /><circle cx="24" cy="24.700" r="1.900" fill={C.berry} />
</>);

/** Rosette on an orange: the number that matters most. */
export const ProfitIcon = icon(<>
  <path d="m15 28-5 17 8-4 5 5 3-16M33 28l5 17-8-4-5 5-3-16" fill={C.berry} /><circle cx="24" cy="19" r="16" fill={C.orange} /><circle cx="24" cy="19" r="12.500" fill={C.lemon} /><path d="M17 23l5-6 4 3 6-7" stroke={C.deep} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /><path d="M27.500 12.500H32V17" stroke={C.deep} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
</>);
