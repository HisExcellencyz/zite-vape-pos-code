/** Uptown Drinks O'Clock brand artwork. */
/** Small copies of the logos, in the "brand" folder of the GitHub code repository. */
const FILES = 'https://cdn.jsdelivr.net/gh/HisExcellencyz/zite-vape-pos-code@4dab8e526ed4c853272f7efe2b2886eb3a9d298f/brand/';
export const BRAND_BADGE = FILES + 'uptown-badge.webp';
/** The browser tab's icon (merged logo), and the landing picture (merged cover). */
export const APP_ICON = FILES + 'uptown-icon.png';
export const LANDING_BG = FILES + 'uptown-cover.webp';
export const BRAND_WORDMARK = FILES + 'uptown-wide.webp';
/** The outlets' uploaded logos are about 1 MB each: show the small copy. A logo uploaded later is not listed here, so it shows as it is. */
const SMALL: Record<string, string> = {
  'e1LvP8cFyBnjk8kh5LugPhdu8E1i3PKq_Uptown_Vapes_Hero_Logo.png': 'vapes-wide.webp',
  'AemJtPrHlNMLCsWq8cuCh0e2oKsemfbx_Uptown_Vapes_Logo.png': 'vapes-badge.webp',
  'ASFVC0oP0jrirRLjIoDPexXZEzDdebY3_Drinks_O_clock_Hero_Logo.png': 'drinks-wide.webp',
  'jrAS2thn20Kw4V6yBdSdB0wNwHa8IPYF_Drinks_O_clock_Logo.png': 'drinks-badge.webp',
};
export const smallLogo = (url?: string) => { const s = SMALL[(url || '').split('/').pop() || '']; return s ? FILES + s : url; };
export const PROMO_BANNER = 'https://images.fillout.com/orgid-811092/flowpublicid-6hepsbbapu/widgetid-default/azvBKarMqzUaMKsXgxKyHn/pasted-image-1794168784699-b68y3z95.png';
