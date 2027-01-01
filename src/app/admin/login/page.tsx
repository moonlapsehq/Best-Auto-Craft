import { redirect } from 'next/navigation';
import { ActionForm } from '@/components/admin.tsx';
import { isAdmin } from '@/lib/auth.ts';
import { login } from '../actions.ts';

export default async function Login() {
  if (await isAdmin()) redirect('/admin');
  return <main><div className="panel login"><h1>Staff login</h1>
    <ActionForm action={login}><label className="grow" style={{ marginTop: 18 }}>Password<input type="password" name="password" required autoComplete="current-password" autoFocus /></label><button className="btn">Sign in</button></ActionForm></div></main>;
}
