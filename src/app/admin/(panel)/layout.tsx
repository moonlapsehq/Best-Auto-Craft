import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Refresh } from '@/components/admin.tsx';
import { requireAdmin } from '@/lib/auth.ts';
import { countNewBookings } from '@/lib/store.ts';
import { logout } from '../actions.ts';

export default async function Panel({ children }: { children: ReactNode }) {
  await requireAdmin();
  const n = await countNewBookings();
  return <>
    <header className="head"><Link className="brand" href="/admin"><Image src="/photos/logo.webp" alt="" width={52} height={52} />Best Auto Craft</Link>
      <nav aria-label="Dashboard"><Link href="/admin">Vehicles</Link><Link href="/admin/bookings">Bookings{n > 0 && <b>{n}<span hidden> new</span></b>}</Link><Link href="/admin/services">Services</Link><a href="/">Website</a></nav>
      <form action={logout}><button className="textbtn">Sign out</button></form></header>
    <main>{children}</main><Refresh seconds={30} />
  </>;
}
