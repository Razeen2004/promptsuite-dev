import { redirect } from 'next/navigation';
import AuthShell from '@/components/dashboard/AuthShell';
import LoginForm from '@/components/dashboard/LoginForm';
import { getUser } from '@/lib/auth/session';

export const metadata = { title: 'Sign in' };
export const dynamic = 'force-dynamic';

export default async function LoginPage() {
  if (await getUser()) redirect('/dashboard');
  return <AuthShell><LoginForm /></AuthShell>;
}
