import AuthShell from '@/components/dashboard/AuthShell';
import ForgotForm from '@/components/dashboard/ForgotForm';

export const metadata = { title: 'Forgot password' };

export default function ForgotPasswordPage() {
  return <AuthShell><ForgotForm /></AuthShell>;
}
