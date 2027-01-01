import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { anek } from '../font.ts';
import '../site.css';
import './admin.css';

export const metadata: Metadata = { title: 'Best Auto Craft dashboard', robots: { index: false, follow: false }, icons: '/photos/logo.jpg' };

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <html lang="en" className={anek.variable}><body className="boardpage">{children}</body></html>;
}
