import type { Lang } from '../content/types.ts';

/** The public address, e.g. https://bestautocraft.com. Until it is set, search engines are told to stay away. */
export const SITE_URL = (process.env.SITE_URL || 'http://localhost:3000').replace(/\/+$/, '');
export const LIVE = !!process.env.SITE_URL;

export const TEL = 'tel:+9779856063877';
export const MORE_LINES = ['985-6063873', '985-6063874', '985-6063875'];
export const EMAIL = 'bestautocraftpokhara@gmail.com';
export const FACEBOOK = 'https://www.facebook.com/profile.php?id=61558670071279';
export const TIKTOK = 'https://www.tiktok.com/@best.auto.craft.a';
export const YOUTUBE = 'https://www.youtube.com/@BestAutoCraftautomobile';
/** The workshop's own Google Maps listing. */
export const GEO = { lat: 28.209567, lng: 83.9892287 };
export const LISTING = 'https://www.google.com/maps?cid=11944645199791713231';
export const MAP_EMBED = LISTING + '&output=embed';
export const DIRECTIONS = 'https://www.google.com/maps/dir/?api=1&destination=Best+Auto+Craft&destination_place_id=ChIJzT_QwkWVlTkRz-uoFYbnw6U';

/** English pages sit at the root, Nepali ones under /ne. */
export const href = (lang: Lang, path = '/') => lang === 'ne' ? (path === '/' ? '/ne' : '/ne' + path) : path;
