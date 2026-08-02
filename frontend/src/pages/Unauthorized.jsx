import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/ui/Button';
import { Role } from '../utils/constants';

export default function Unauthorized() {
  const { user } = useAuth();
  const homePath = user?.role === Role.ADMIN ? '/admin' : '/intern';

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-cream-100 px-4 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600">
        <ShieldAlert size={26} />
      </div>
      <h1 className="font-display text-2xl font-semibold text-ink-900">Access denied</h1>
      <p className="max-w-sm text-sm text-ink-400">
        You don&apos;t have permission to view this page. If you think this is a mistake, contact
        your administrator.
      </p>
      <Link to={homePath}>
        <Button>Back to dashboard</Button>
      </Link>
    </div>
  );
}
