import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LayoutGrid } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import FormField from '../components/ui/FormField';
import Button from '../components/ui/Button';
import { extractError } from '../utils/errorHandler';
import { Role } from '../utils/constants';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  async function onSubmit(values) {
    setFormError('');
    try {
      const user = await login(values.email, values.password);
      toast.success(`Welcome back, ${user.fullName.split(' ')[0]}!`);
      navigate(user.role === Role.ADMIN ? '/admin' : '/intern', { replace: true });
    } catch (error) {
      setFormError(extractError(error).message);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-cream-50 via-cream-100 to-brand-100 px-4 py-10">
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-brand-200/50 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-brand-300/40 blur-3xl" />

      <div className="relative w-full max-w-md">
        <div className="mb-8 flex items-center justify-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink-900 text-white">
            <LayoutGrid size={18} />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight text-ink-900">
            Internship Tracker
          </span>
        </div>

        <div className="rounded-2xl bg-white/90 p-8 shadow-card backdrop-blur">
          <h1 className="font-display text-2xl font-semibold text-ink-900">Welcome back</h1>
          <p className="mt-1 text-sm text-ink-400">Log in to manage your internship workflow.</p>

          {formError && (
            <div className="mt-5 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6" noValidate>
            <FormField
              label="Email"
              type="email"
              placeholder="you@internship.com"
              required
              registration={register('email', {
                required: 'Email is required',
                pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
              })}
              error={errors.email}
              className="mb-4"
            />

            <div className="relative">
              <FormField
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                required
                registration={register('password', { required: 'Password is required' })}
                error={errors.password}
                className="mb-1"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-[38px] text-ink-300 hover:text-ink-600"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>

            <Button type="submit" loading={isSubmitting} className="mt-5 w-full" size="lg">
              {isSubmitting ? 'Logging in…' : 'Log in'}
            </Button>
          </form>
        </div>

        <div className="mt-6 rounded-2xl border border-ink-100 bg-white/70 p-4 text-center text-xs text-ink-400">
          <p className="mb-1.5 font-semibold text-ink-500">Demo credentials</p>
          <p>Admin: admin@internship.com / Admin@123</p>
          <p>Intern: nimal@intern.com / Intern@123</p>
        </div>
      </div>
    </div>
  );
}
