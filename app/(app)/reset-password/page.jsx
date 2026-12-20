import AuthShell from '@/components/dashboard/AuthShell';
import ResetForm from '@/components/dashboard/ResetForm';

export const metadata = { title: 'Choose a new password' };

export default async function ResetPasswordPage({ searchParams }) {
  const { token } = await searchParams;
  return <AuthShell><ResetForm token={typeof token === 'string' ? token : ''} /></AuthShell>;
}
