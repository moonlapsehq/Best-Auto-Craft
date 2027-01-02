import { Anek_Devanagari } from 'next/font/google';
// Served from this site, so no visitor waits on (or is seen by) Google.
// Only the Latin letters are fetched early. The browser fetches the larger Nepali file when a page needs it.
export const anek = Anek_Devanagari({ subsets: ['latin'], variable: '--anek', display: 'swap' });
