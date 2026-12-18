import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { BrandLogo } from '@/components/common';
import { useAuth } from '@/contexts/AuthContext';
import { useDocumentTitle } from '@/hooks';
import { extractApiErrorMessage } from '@/utils/error';

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid admin email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function AdminLoginPage() {
  useDocumentTitle('Admin Login');
  const { isAuthenticated, isLoading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);

  const fromPath =
    (location.state as { from?: { pathname?: string } } | null)?.from
      ?.pathname || '/admin';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  if (!isLoading && isAuthenticated) {
    return <Navigate to={fromPath} replace />;
  }

  const onSubmit = async (values: LoginFormValues) => {
    try {
      await login(values);
      toast.success('Welcome back to T.S Power Tools Admin!');
      navigate(fromPath, { replace: true });
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Invalid email or password.'));
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-gradient-to-br from-[#05271D] via-[#073B28] to-[#0D4F35] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <BrandLogo variant="light" size="lg" />
        </div>

        <div className="rounded-3xl border border-white/15 bg-white p-7 shadow-2xl sm:p-9">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#43B02A]/15 text-[#168A3D]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-extrabold text-[#073B28]">
                Admin Sign In
              </h1>
              <p className="text-xs text-[#05271D]/65">
                Authorized T.S Power Tools personnel only
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#05271D]">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#05271D]/45" />
                <input
                  type="email"
                  autoComplete="email"
                  {...register('email')}
                  placeholder="admin@tspowertools.com"
                  className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] py-3 pr-4 pl-10 text-sm outline-none transition focus:border-[#43B02A] focus:bg-white"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#05271D]">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#05271D]/45" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  {...register('password')}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] py-3 pr-11 pl-10 text-sm outline-none transition focus:border-[#43B02A] focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#05271D]/50 hover:text-[#073B28]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 w-full rounded-xl bg-[#073B28] py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#05271D] disabled:opacity-60"
            >
              {isSubmitting ? 'Signing in...' : 'Sign In to Dashboard'}
            </button>
          </form>

          <div className="mt-6 border-t border-[#073B28]/10 pt-4 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#168A3D] hover:text-[#073B28]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Customer Website
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
