import { Instrument_Serif, Inter, IBM_Plex_Mono } from 'next/font/google';

export const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--f-serif', display: 'swap' });
export const sans = Inter({ subsets: ['latin'], weight: ['300', '400', '500', '600'], variable: '--f-sans', display: 'swap' });
export const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--f-mono', display: 'swap' });
