'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Loader2, LogIn } from 'lucide-react';

import { useAuthStore } from '@/lib/store/auth-store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

function safeNextPath(value: string | null): string {
  if (!value) return '/dashboard';
  if (!value.startsWith('/') || value.startsWith('//') || value.includes('\\')) {
    return '/dashboard';
  }
  try {
    const url = new URL(value, window.location.origin);
    if (url.origin !== window.location.origin) return '/dashboard';
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return '/dashboard';
  }
}

export default function AuthCallbackPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const completeSignIn = async () => {
      const params = new URLSearchParams(window.location.search);
      const nextPath = safeNextPath(params.get('next'));

      const user = await useAuthStore.getState().refreshUser();
      if (cancelled) return;

      if (user) {
        router.replace(nextPath);
        router.refresh();
      } else {
        setError('We could not start your session. Please sign in again.');
      }
    };

    void completeSignIn();

    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#f4f2ea] p-4">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(34,197,94,.12),transparent_25%),radial-gradient(circle_at_85%_75%,rgba(59,130,246,.08),transparent_24%)]" />
      <Card className="relative z-10 w-full max-w-md border-border/80 shadow-[0_24px_80px_rgba(15,23,42,.10)]">
        <CardHeader className="space-y-1 text-center">
          <div className="mb-4 flex justify-center">
            <div className="rounded-full bg-primary p-3">
              <LogIn className="h-6 w-6 text-primary-foreground" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">
            {error ? 'Sign-in failed' : 'Completing sign-in'}
          </CardTitle>
          <CardDescription>
            {error
              ? error
              : 'Securely finishing your Google sign-in...'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error ? (
            <Button asChild className="w-full">
              <Link href="/login">Back to sign in</Link>
            </Button>
          ) : (
            <div className="flex items-center justify-center py-2">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
