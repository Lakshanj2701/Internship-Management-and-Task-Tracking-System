import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/ui/Button';
import { Role } from '../utils/constants';

export default function NotFound() {
  const { isAuthenticated, user } = useAuth();
  const homePath = isAuthenticated ? (user?.role === Role.ADMIN ? '/admin' : '/intern') : '/login';

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-cream-100 px-4 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-ink-100 text-ink-500">
        <Compass size={26} />
      </div>
      <h1 className="font-display text-2xl font-semibold text-ink-900">Page not found</h1>
      <p className="max-w-sm text-sm text-ink-400">
        The page you&apos;re looking for doesn&apos;t exist or may have moved.
      </p>
      <Link to={homePath}>
        <Button>Take me home</Button>
      </Link>
    </div>
  );
}
