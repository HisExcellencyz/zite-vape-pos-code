import type { ReactNode, SVGProps } from 'react';

// Uptown's own picture icons. Each is drawn in full colour so it can stand alone, without a label, on a phone.
export type BarIcon = (props: SVGProps<SVGSVGElement>) => ReactNode;

const C = { wine: '#8E1B3A', rose: '#E0476B', amber: '#F2A422', gold: '#FFD166', foam: '#FFF3D6', bottle: '#1F7A55', mint: '#6FD6A3', oak: '#A8642F', bark: '#5E3318', glass: '#CFEAF2', ink: '#2B1520', orange: '#F26B2B', lime: '#A9D94B', steel: '#8FA3B5', white: '#FFFFFF' };

const icon = (children: ReactNode): BarIcon => function Icon(props) {
  return <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" {...props}>{children}</svg>;
};

/** Bar shelf: three bottles of different heights read as a chart. */
export const DashboardIcon = icon(<>
  <rect x="3" y="39" width="42" height="5" rx="2" fill={C.oak} /><path d="M3 41.500h42" stroke={C.bark} strokeWidth="1.400" />
  <path d="M8 24c0-2 2-2.500 2-5v-3h4v3c0 2.500 2 3 2 5v15H8V24Z" fill={C.bottle} /><rect x="9.500" y="13" width="5" height="4" rx="1" fill={C.gold} /><rect x="8" y="28" width="8" height="6" fill={C.foam} />
  <path d="M19 19c0-3 2.500-3.500 2.500-6.500V9h5v3.500c0 3 2.500 3.500 2.500 6.500v20H19V19Z" fill={C.amber} /><rect x="21" y="5" width="6" height="5" rx="1.200" fill={C.bark} /><rect x="19" y="24" width="10" height="8" fill={C.foam} /><path d="m24 25.200 1 2 2.100.3-1.500 1.500.3 2.100-1.900-1-1.900 1 .3-2.100-1.500-1.500 2.100-.3 1-2Z" fill={C.wine} />
  <path d="M32 14c0-3 2.500-3 2.500-6V5h4v3c0 3 2.500 3 2.500 6v25h-9V14Z" fill={C.wine} /><rect x="34" y="2" width="5" height="4" rx="1" fill={C.gold} /><rect x="32" y="20" width="9" height="8" fill={C.foam} />
  <path d="M10 26v10M21.500 21v15M34.500 17v19" stroke={C.white} strokeWidth="1.400" strokeLinecap="round" opacity=".45" />
</>);

/** Cocktail with a lime wheel and a cherry: ringing up a drink. */
export const PosIcon = icon(<>
  <path d="M33 4 26 24" stroke={C.steel} strokeWidth="2.200" strokeLinecap="round" /><circle cx="37" cy="13" r="8" fill={C.bottle} /><circle cx="37" cy="13" r="6.200" fill={C.lime} /><path d="M37 7v12M31 13h12M33 9l8 8M41 9l-8 8" stroke={C.foam} strokeWidth="1.300" />
  <path d="M4 11h36L22 31 4 11Z" fill={C.glass} /><path d="M9.500 17h25L22 31 9.500 17Z" fill={C.rose} /><path d="M9.500 17h25l-3.600 4H13l-3.500-4Z" fill={C.orange} /><circle cx="18" cy="16" r="3.600" fill={C.wine} /><path d="M18 12.500c0-4 2-6 5-7" stroke={C.bottle} strokeWidth="1.700" strokeLinecap="round" />
  <path d="M22 30v11" stroke={C.steel} strokeWidth="3" /><path d="M12 43c0-2.500 5-3.500 10-3.500S32 40.500 32 43v1H12v-1Z" fill={C.steel} /><path d="m8 13 6 7" stroke={C.white} strokeWidth="1.800" strokeLinecap="round" opacity=".8" />
</>);

/** Beer mug full of coins: money coming in. */
export const IncomeIcon = icon(<>
  <path d="M32 19h6a6 6 0 0 1 6 6v7a6 6 0 0 1-6 6h-6" stroke={C.steel} strokeWidth="4" /><path d="M6 15h28v25a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V15Z" fill={C.amber} /><path d="M12 22v16M20 22v16M28 22v16" stroke={C.gold} strokeWidth="3" strokeLinecap="round" />
  <path d="M4 14a6 6 0 0 1 7-6 8 8 0 0 1 14-1 7 7 0 0 1 11 7c0 4-4 5-6 3-1 5-7 5-8 1-2 3-7 3-8-1-3 3-10 2-10-3Z" fill={C.foam} /><circle cx="33" cy="35" r="10" fill={C.bark} /><circle cx="33" cy="35" r="8.500" fill={C.gold} />
  <path d="M30 30v10M36 30l-5.500 5L36 40" stroke={C.wine} strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" />
</>);

/** Wallet with a note leaving and a bottle cap clasp. */
export const ExpensesIcon = icon(<>
  <rect x="11" y="4" width="25" height="17" rx="2" fill={C.mint} transform="rotate(-8 23 12)" /><circle cx="23" cy="12" r="4" fill={C.bottle} /><path d="M34 3h9v9M42 4 33 13" stroke={C.rose} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  <rect x="4" y="16" width="38" height="28" rx="6" fill={C.wine} /><path d="M8 22h30" stroke={C.rose} strokeWidth="1.600" strokeDasharray="3 2.500" /><rect x="27" y="25" width="18" height="11" rx="5" fill={C.bark} />
  <path d="m34 25.700 1.500 1 1.700-.4.800 1.600 1.700.6-.1 1.800 1.100 1.400-1.100 1.300.1 1.800-1.700.6-.8 1.600-1.700-.4-1.500 1-1.500-1-1.700.4-.8-1.600-1.700-.6.100-1.800-1.100-1.300 1.100-1.400-.1-1.800 1.700-.6.800-1.600 1.700.4 1.500-1Z" fill={C.gold} /><circle cx="34" cy="30.800" r="2.600" fill={C.orange} />
</>);

/** Report page beside a wine glass. */
export const ReportsIcon = icon(<>
  <path d="M6 4h19l8 8v29a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z" fill={C.foam} /><path d="m25 4 8 8h-6a2 2 0 0 1-2-2V4Z" fill={C.amber} /><path d="M8 13h12M8 19h16" stroke={C.ink} strokeWidth="2.200" strokeLinecap="round" opacity=".55" />
  <rect x="8" y="30" width="4" height="9" rx="1.500" fill={C.bottle} /><rect x="14" y="26" width="4" height="13" rx="1.500" fill={C.amber} /><rect x="20" y="28" width="4" height="11" rx="1.500" fill={C.rose} />
  <path d="M26 17h19c1 9-2 16-9.500 16S25 26 26 17Z" fill={C.glass} /><path d="M26 23h19c-.5 6-3.500 10-9.500 10S26.500 29 26 23Z" fill={C.wine} /><path d="M35.500 33v9" stroke={C.steel} strokeWidth="2.600" /><path d="M28.500 44c0-2 3-3 7-3s7 1 7 3h-14Z" fill={C.steel} /><path d="M29 19c0 3 .4 6 1.500 8" stroke={C.white} strokeWidth="1.600" strokeLinecap="round" opacity=".8" />
</>);

/** Crate of assorted bottles. */
export const InventoryIcon = icon(<>
  <path d="M8 15c0-2 1.500-2 1.500-4V5h5v6c0 2 1.500 2 1.500 4v10H8V15Z" fill={C.bottle} /><rect x="9" y="3" width="6" height="4" rx="1" fill={C.gold} />
  <path d="M19 13c0-2 2-2.500 2-5V4h6v4c0 2.500 2 3 2 5v12H19V13Z" fill={C.amber} /><rect x="20.500" y="2" width="7" height="4" rx="1" fill={C.wine} /><path d="M32 15c0-2 1.500-2 1.500-4V5h5v6c0 2 1.500 2 1.500 4v10h-8V15Z" fill={C.wine} /><rect x="33" y="3" width="6" height="4" rx="1" fill={C.gold} />
  <rect x="3" y="21" width="42" height="23" rx="3" fill={C.oak} /><path d="M3 28.500h42M3 36.500h42" stroke={C.bark} strokeWidth="2" /><path d="M9 21v23M39 21v23" stroke={C.bark} strokeWidth="4" /><rect x="17" y="27" width="14" height="11" rx="2" fill={C.foam} /><path d="M21 34.500 24 29l3 5.500h-6Z" fill={C.wine} />
</>);

/** Two friends clinking glasses. */
export const CustomersIcon = icon(<>
  <circle cx="12" cy="13" r="7" fill="#C98B5E" /><path d="M5 13c-1-7 4-10 8-9 5 0 7 4 6 8-4 0-6-1-8-3-1 2-3 4-6 4Z" fill={C.ink} /><path d="M1 44c0-13 4-21 11-21s11 8 11 21H1Z" fill={C.wine} />
  <circle cx="36" cy="13" r="7" fill="#8A5636" /><path d="M29 13c-1-6 3-9 7-9s8 3 7 9c-1-3-3-4-7-4s-6 1-7 4Z" fill={C.bark} /><path d="M25 44c0-13 4-21 11-21s11 8 11 21H25Z" fill={C.bottle} />
  <path d="M15 25h8l-1 12h-5l-2-12Z" fill={C.glass} /><path d="M15.500 29h7.200L22 37h-5l-1.500-8Z" fill={C.amber} /><path d="M25 25h8l-2 12h-5l-1-12Z" fill={C.glass} /><path d="M25.300 29h7.200L31 37h-5l-.7-8Z" fill={C.rose} /><path d="M24 20v-5M20 21l-2.500-4M28 21l2.500-4" stroke={C.gold} strokeWidth="2.200" strokeLinecap="round" />
</>);

/** Delivery truck carrying a barrel. */
export const SuppliersIcon = icon(<>
  <rect x="2" y="32" width="29" height="4" rx="1" fill={C.bark} /><path d="M4 12c-2 6-2 13 0 19h23c2-6 2-13 0-19H4Z" fill={C.oak} /><path d="M9 12c-1.500 6-1.500 13 0 19M22 12c1.500 6 1.500 13 0 19" stroke={C.gold} strokeWidth="2.600" /><path d="M15.500 12v19" stroke={C.bark} strokeWidth="1.400" /><circle cx="15.500" cy="21.500" r="3.200" fill={C.wine} />
  <path d="M31 18h7l8 8v10H31V18Z" fill={C.wine} /><path d="M34 21h3.500l5 5H34v-5Z" fill={C.glass} /><path d="M31 32h15v4H31z" fill={C.rose} /><circle cx="11" cy="38" r="6" fill={C.ink} /><circle cx="11" cy="38" r="2.400" fill={C.gold} /><circle cx="37" cy="38" r="6" fill={C.ink} /><circle cx="37" cy="38" r="2.400" fill={C.gold} />
</>);

/** Map with a wine-red pin holding a bottle. */
export const AddressesIcon = icon(<>
  <path d="m3 21 13-5 16 5 13-5v23l-13 5-16-5-13 5V21Z" fill={C.mint} /><path d="m16 16 16 5v23l-16-5V16Z" fill={C.bottle} opacity=".55" /><path d="M5 34c7-5 11 2 18-3s13 0 20-5" stroke={C.gold} strokeWidth="2.600" strokeDasharray="4 3" strokeLinecap="round" />
  <path d="M24 38C15 27 12 22 12 15a12 12 0 0 1 24 0c0 7-3 12-12 23Z" fill={C.wine} /><circle cx="24" cy="15" r="8.500" fill={C.foam} /><path d="M21 15c0-1.500 1.500-1.700 1.500-3.200V9h3v2.800c0 1.500 1.500 1.700 1.500 3.200v6h-6v-6Z" fill={C.amber} /><rect x="22" y="7.500" width="4" height="2.500" rx=".8" fill={C.bark} />
</>);

/** Bottle cap used as a cog, with a corkscrew. */
export const SettingsIcon = icon(<>
  <path d="m22 3 3.500 3 4.300-1.800 2.200 4.100 4.700.2.500 4.600 4.200 2.100-1.300 4.500L43 23l-2.900 3.300 1.300 4.500-4.200 2.100-.5 4.600-4.700.2-2.200 4.100-4.300-1.800L22 43l-3.500-3-4.300 1.800-2.200-4.100-4.700-.2-.5-4.600-4.200-2.100 1.300-4.500L1 23l2.900-3.300-1.300-4.500 4.200-2.100.5-4.600 4.700-.2 2.200-4.100L18.500 6 22 3Z" fill={C.amber} />
  <circle cx="22" cy="23" r="13" fill={C.wine} /><circle cx="22" cy="23" r="10" stroke={C.gold} strokeWidth="1.600" /><path d="M14 19h16" stroke={C.oak} strokeWidth="6" strokeLinecap="round" /><path d="M22 21c4 1 4 3 0 4s-4 3 0 4 4 3 0 4" stroke={C.glass} strokeWidth="2.400" strokeLinecap="round" />
  <circle cx="38" cy="38" r="8" fill={C.bottle} /><path d="m34.500 38 2.500 2.500 4.500-5" stroke={C.white} strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round" />
</>);

/** Ageing barrel: records laid down for later. */
export const ArchiveIcon = icon(<>
  <path d="M9 5h30c5 11 5 25 0 36H9C4 30 4 16 9 5Z" fill={C.oak} /><path d="M17 5c-3 11-3 25 0 36M24 5v36M31 5c3 11 3 25 0 36" stroke={C.bark} strokeWidth="1.500" /><path d="M7 11h34M5.500 17h37M5.500 29h37M7 35h34" stroke={C.gold} strokeWidth="2.800" />
  <circle cx="24" cy="23" r="9" fill={C.foam} /><path d="M24 17.500V28M19.500 24l4.500 4.500 4.500-4.500" stroke={C.wine} strokeWidth="2.800" strokeLinecap="round" strokeLinejoin="round" /><path d="M10 44h8M30 44h8" stroke={C.bark} strokeWidth="4" strokeLinecap="round" />
</>);

/** Four bar tiles: everything else. */
export const MoreIcon = icon(<>
  <rect x="4" y="4" width="18" height="18" rx="6" fill={C.wine} /><rect x="26" y="4" width="18" height="18" rx="6" fill={C.amber} /><rect x="4" y="26" width="18" height="18" rx="6" fill={C.bottle} /><rect x="26" y="26" width="18" height="18" rx="6" fill={C.orange} />
  <path d="M8.500 9h9L13 14.500 8.500 9ZM13 14v4M10.500 18h5" stroke={C.white} strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" /><path d="M31 9h6v8h-6zM37 11h2.500v4H37" stroke={C.ink} strokeWidth="1.800" strokeLinejoin="round" /><path d="M11 40v-5l1-2v-3h2v3l1 2v5h-4Z" fill={C.white} /><circle cx="35" cy="35" r="4.500" fill={C.foam} /><path d="M35 30.500v9M30.500 35h9" stroke={C.orange} strokeWidth="1.300" />
</>);

/** Champagne popping: the number that matters most. */
export const ProfitIcon = icon(<>
  <path d="M16 24c0-4 4-5 4-10V9h8v5c0 5 4 6 4 10v18a2 2 0 0 1-2 2H18a2 2 0 0 1-2-2V24Z" fill={C.bottle} /><path d="M19 9h10v7c-3 2-7 2-10 0V9Z" fill={C.gold} /><rect x="16" y="26" width="16" height="11" fill={C.foam} /><path d="m19.500 33.500 3-3.500 2.500 2 4-4.500" stroke={C.wine} strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" />
  <rect x="21" y="1" width="6" height="5" rx="1.500" fill={C.oak} transform="rotate(14 24 3)" /><path d="M14 9 9 5M13 15H7M34 9l5-4M35 15h6" stroke={C.amber} strokeWidth="2.600" strokeLinecap="round" /><circle cx="8" cy="22" r="2" fill={C.rose} /><circle cx="40" cy="22" r="2" fill={C.mint} /><circle cx="42" cy="9" r="1.500" fill={C.rose} /><circle cx="5" cy="10" r="1.500" fill={C.mint} />
</>);
