'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { GraduationCap, LoaderCircle, LockKeyhole } from 'lucide-react';
import Starfield from '@/components/Starfield';

type AuthMode = 'login' | 'register' | 'forgot-password';

const inputClass =
  'mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none placeholder:text-gray-500 focus:border-indigo-400';

export default function AuthPage({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const isRegister = mode === 'register';
  const isForgotPassword = mode === 'forgot-password';

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setMessage('');
    setIsSubmitting(true);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload: Record<string, string> = {};
    formData.forEach((value, key) => {
      if (typeof value === 'string') payload[key] = value;
    });

    const endpoint = isForgotPassword
      ? '/api/auth/forgot-password'
      : isRegister
        ? '/api/auth/register'
        : '/api/auth/login';

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as { error?: string; message?: string };
      if (!response.ok) throw new Error(data.error || 'Unable to complete your request.');

      if (isForgotPassword) {
        setMessage(data.message || 'If an account exists, a reset link will be sent.');
      } else {
        router.replace('/dashboard');
        router.refresh();
      }
    } catch (submitError: unknown) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to complete your request.');
    } finally {
      setIsSubmitting(false);
    }
  }

  const title = isForgotPassword ? 'Forgot password?' : isRegister ? 'Create your account' : 'Welcome back';
  const description = isForgotPassword
    ? 'Enter your email and we will send you a password reset link.'
    : isRegister
      ? 'Sign up to start learning with Thakur Academy.'
      : 'Sign in to continue to your learning space.';

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12">
      <Starfield />
      <section className="relative z-10 w-full max-w-md rounded-3xl border border-white/10 bg-[#101629]/95 p-8 shadow-2xl shadow-indigo-950/60">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-amber-500">
          <GraduationCap className="h-7 w-7 text-white" aria-hidden="true" />
        </div>
        <h1 className="text-center font-display text-2xl font-bold text-white">{title}</h1>
        <p className="mt-2 text-center text-sm leading-6 text-gray-400">{description}</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          {isRegister && (
            <label className="block text-sm font-medium text-gray-300">
              Username
              <input
                autoComplete="username"
                className={inputClass}
                maxLength={50}
                minLength={2}
                name="username"
                placeholder="Your name"
                required
              />
            </label>
          )}
          <label className="block text-sm font-medium text-gray-300">
            Email
            <input
              autoComplete="email"
              className={inputClass}
              maxLength={254}
              name="email"
              placeholder="you@example.com"
              required
              type="email"
            />
          </label>
          {!isForgotPassword && (
            <label className="block text-sm font-medium text-gray-300">
              Password
              <input
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                className={inputClass}
                maxLength={128}
                minLength={isRegister ? 8 : undefined}
                name="password"
                placeholder={isRegister ? 'At least 8 characters' : 'Your password'}
                required
                type="password"
              />
            </label>
          )}
          {mode === 'login' && (
            <div className="-mt-2 text-right">
              <Link className="text-sm text-indigo-300 hover:text-indigo-200" href="/forgot-password">
                Forgot password?
              </Link>
            </div>
          )}
          <button
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 px-5 py-3.5 font-semibold text-white transition hover:from-indigo-400 hover:to-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting && <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />}
            {isSubmitting
              ? 'Please wait…'
              : isForgotPassword
                ? 'Send reset link'
                : isRegister
                  ? 'Create account'
                  : 'Sign in'}
          </button>
        </form>

        {error && <p className="mt-4 text-sm text-rose-300" role="alert">{error}</p>}
        {message && <p className="mt-4 text-sm leading-6 text-emerald-300" role="status">{message}</p>}

        <p className="mt-6 text-center text-sm text-gray-400">
          {isForgotPassword ? (
            <Link className="text-indigo-300 hover:text-indigo-200" href="/login">Back to sign in</Link>
          ) : isRegister ? (
            <>Already have an account? <Link className="text-indigo-300 hover:text-indigo-200" href="/login">Sign in</Link></>
          ) : (
            <>New here? <Link className="text-indigo-300 hover:text-indigo-200" href="/register">Create an account</Link></>
          )}
        </p>
        <p className="mt-5 flex items-center justify-center gap-2 text-xs text-gray-500">
          <LockKeyhole className="h-3.5 w-3.5" aria-hidden="true" />
          Passwords are securely hashed and never stored in plain text.
        </p>
      </section>
    </main>
  );
}
