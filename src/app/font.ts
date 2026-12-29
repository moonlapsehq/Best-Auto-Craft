import { Anek_Devanagari } from 'next/font/google';
// Served from this site, so no visitor waits on (or is seen by) Google.
export const anek = Anek_Devanagari({ subsets: ['latin', 'devanagari'], axes: ['wdth'], variable: '--anek', display: 'swap' });
