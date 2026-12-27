'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { GraduationCap, LoaderCircle } from 'lucide-react';
import Starfield from '@/components/Starfield';

const inputClass =
  'mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none placeholder:text-gray-500 focus:border-indigo-400';

export default function ResetPasswordPage() {
  const [token, setToken] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const resetToken = new URLSearchParams(window.location.search).get('token') || '';
    setToken(resetToken);
    if (!resetToken) setError('This password reset link is invalid or expired.');
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setMessage('');
    const formData = new FormData(event.currentTarget);
    const password = formData.get('password');
    const confirmation = formData.get('confirmPassword');
    if (password !== confirmation) {
      setError('The passwords do not match.');
      return;
    }
    if (typeof password !== 'string') {
      setError('Enter a new password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const data = (await response.json()) as { error?: string; message?: string };
      if (!response.ok) throw new Error(data.error || 'Unable to reset password.');
      setMessage(data.message || 'Password reset successfully.');
    } catch (submitError: unknown) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to reset password.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12">
      <Starfield />
      <section className="relative z-10 w-full max-w-md rounded-3xl border border-white/10 bg-[#101629]/95 p-8 shadow-2xl shadow-indigo-950/60">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-amber-500">
          <GraduationCap className="h-7 w-7 text-white" aria-hidden="true" />
        </div>
        <h1 className="text-center font-display text-2xl font-bold text-white">Choose a new password</h1>
        <p className="mt-2 text-center text-sm leading-6 text-gray-400">Reset your Thakur Academy account password.</p>
        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <label className="block text-sm font-medium text-gray-300">
            New password
            <input
              autoComplete="new-password"
              className={inputClass}
              maxLength={128}
              minLength={8}
              name="password"
              required
              type="password"
            />
          </label>
          <label className="block text-sm font-medium text-gray-300">
            Confirm password
            <input
              autoComplete="new-password"
              className={inputClass}
              maxLength={128}
              minLength={8}
              name="confirmPassword"
              required
              type="password"
            />
          </label>
          <button
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 px-5 py-3.5 font-semibold text-white disabled:opacity-60"
            disabled={isSubmitting || !token}
            type="submit"
          >
            {isSubmitting && <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />}
            {isSubmitting ? 'Updating password…' : 'Reset password'}
          </button>
        </form>
        {error && <p className="mt-4 text-sm text-rose-300" role="alert">{error}</p>}
        {message && <p className="mt-4 text-sm text-emerald-300" role="status">{message}</p>}
        <p className="mt-6 text-center text-sm text-gray-400">
          <Link className="text-indigo-300 hover:text-indigo-200" href="/login">Back to sign in</Link>
        </p>
      </section>
    </main>
  );
}
