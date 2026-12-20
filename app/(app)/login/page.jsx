import AuthShell from '@/components/dashboard/AuthShell';
import LoginForm from '@/components/dashboard/LoginForm';

export const metadata = { title: 'Sign in' };

export default function LoginPage() {
  return <AuthShell><LoginForm /></AuthShell>;
}
