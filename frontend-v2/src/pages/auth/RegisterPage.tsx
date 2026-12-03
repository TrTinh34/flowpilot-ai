import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, User } from 'lucide-react';
import { FormErrorBanner } from '@/components/common/FormErrorBanner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { register as registerUser } from '@/features/auth/api/auth.api';
import { registerSchema, type RegisterFormValues } from '@/features/auth/schemas/auth.schema';
import { AuthLayout } from '@/layouts/AuthLayout';
import { extractApiErrorMessage } from '@/services/api-client';

function mapRegisterError(error: unknown): string {
  const status = (error as { response?: { status?: number } })?.response?.status;
  if (status === 409) return 'An account with this email already exists.';
  if (status === 429) return 'Too many requests. Please wait a moment and try again.';
  if (status && status >= 500) return 'A server error occurred. Please try again later.';
  if (!status) return 'Unable to connect. Please check your connection and try again.';
  return extractApiErrorMessage(error);
}

export function RegisterPage() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { displayName: '', email: '', password: '', confirmPassword: '' },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      await registerUser({
        displayName: values.displayName,
        email: values.email,
        password: values.password,
      });
      navigate('/login?registered=1', { replace: true });
    } catch (err) {
      setServerError(mapRegisterError(err));
    }
  };

  return (
    <AuthLayout>
      <Card variant="elevated" className="p-6">
        <CardHeader>
          <CardTitle className="font-headline text-2xl font-bold text-on-surface">
            Create your account
          </CardTitle>
          <CardDescription className="text-sm text-on-surface-variant">
            Start planning projects with your team in FlowPilot AI.
          </CardDescription>
        </CardHeader>

        <CardContent className="mt-5 space-y-4">
          <FormErrorBanner message={serverError} />

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-on-surface">Full name</span>
              <Input
                type="text"
                autoComplete="name"
                placeholder="Elena Rostova"
                hasError={Boolean(errors.displayName)}
                leftIcon={<User className="h-4 w-4" />}
                {...register('displayName')}
              />
              {errors.displayName && (
                <span role="alert" className="text-xs text-error">
                  {errors.displayName.message}
                </span>
              )}
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-on-surface">Work email</span>
              <Input
                type="email"
                autoComplete="email"
                placeholder="elena@northstar.io"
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
              <Input
                type="password"
                autoComplete="new-password"
                placeholder="Create a password"
                hasError={Boolean(errors.password)}
                leftIcon={<Lock className="h-4 w-4" />}
                {...register('password')}
              />
              {errors.password && (
                <span role="alert" className="text-xs text-error">
                  {errors.password.message}
                </span>
              )}
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-on-surface">Confirm password</span>
              <Input
                type="password"
                autoComplete="new-password"
                placeholder="Confirm your password"
                hasError={Boolean(errors.confirmPassword)}
                leftIcon={<Lock className="h-4 w-4" />}
                {...register('confirmPassword')}
              />
              {errors.confirmPassword && (
                <span role="alert" className="text-xs text-error">
                  {errors.confirmPassword.message}
                </span>
              )}
            </label>

            <Button type="submit" variant="primary" className="w-full" isLoading={isSubmitting}>
              Create Account
            </Button>
          </form>

          <p className="pt-2 text-center text-sm text-on-surface-variant">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </AuthLayout>
  );
}
