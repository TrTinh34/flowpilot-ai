import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useAuthStore } from '@/app/store/auth.store';
import { FormErrorBanner } from '@/components/common/FormErrorBanner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { getCurrentUser, login } from '@/features/auth/api/auth.api';
import { loginSchema, type LoginFormValues } from '@/features/auth/schemas/auth.schema';
import { AuthLayout } from '@/layouts/AuthLayout';
import { extractApiErrorMessage } from '@/services/api-client';

function mapLoginError(error: unknown): string {
  const status = (error as { response?: { status?: number } })?.response?.status;
  if (status === 401) return 'Incorrect email or password. Please try again.';
  if (status === 429) return 'Too many login attempts. Please wait a moment and try again.';
  if (status && status >= 500) return 'A server error occurred. Please try again later.';
  if (!status) return 'Unable to connect. Please check your connection and try again.';
  return extractApiErrorMessage(error);
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const justRegistered = searchParams.get('registered') === '1';
  const fromState = (
    location.state as { from?: { pathname: string; search?: string; hash?: string } } | null
  )?.from;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const tokenData = await login(values);
      useAuthStore.getState().setAuth(tokenData.accessToken, tokenData.expiresIn, null);
      const user = await getCurrentUser();
      useAuthStore.getState().setAuth(tokenData.accessToken, tokenData.expiresIn, user);
      const target = fromState
        ? `${fromState.pathname}${fromState.search ?? ''}${fromState.hash ?? ''}`
        : '/dashboard';
      navigate(target, { replace: true });
    } catch (err) {
      useAuthStore.getState().clearAuth();
      setServerError(mapLoginError(err));
    }
  };

  return (
    <AuthLayout>
      <Card variant="elevated" className="p-6">
        <CardHeader>
          <CardTitle className="font-headline text-2xl font-bold text-on-surface">
            Sign in to FlowPilot AI
          </CardTitle>
          <CardDescription className="text-sm text-on-surface-variant">
            Enter your workspace credentials to continue.
          </CardDescription>
        </CardHeader>

        <CardContent className="mt-5 space-y-4">
          {justRegistered && (
            <div
              role="status"
              className="rounded-[var(--radius-default)] border border-success/40 bg-success-container px-3.5 py-2.5 text-sm text-on-success-container"
            >
              Account created. Sign in with your email and password.
            </div>
          )}

          <FormErrorBanner message={serverError} />

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-on-surface">Work email</span>
              <Input
                type="email"
                autoComplete="email"
                placeholder="alex@northstar.io"
                hasError={Boolean(errors.email)}
                leftIcon={<Mail className="h-4 w-4" />}
                {...register('email')}
              />
              {errors.email && (
                <span role="alert" className="text-xs text-error">
                  {errors.email.message}
                </span>
              )}
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-on-surface">Password</span>
              <div className="relative flex items-center">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  hasError={Boolean(errors.password)}
                  leftIcon={<Lock className="h-4 w-4" />}
                  className="pr-10"
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 inline-flex h-7 w-7 items-center justify-center rounded text-outline hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <span role="alert" className="text-xs text-error">
                  {errors.password.message}
                </span>
              )}
            </label>

            <Button type="submit" variant="primary" className="w-full" isLoading={isSubmitting}>
              Sign In to Workspace
            </Button>
          </form>

          <p className="pt-2 text-center text-sm text-on-surface-variant">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-semibold text-primary hover:underline">
              Create account
            </Link>
          </p>
        </CardContent>
      </Card>
    </AuthLayout>
  );
}
