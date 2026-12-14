'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/lib/store/auth-store';
import { GoogleAuthButton } from '@/components/auth/google-auth-button';
import { getAuthErrorMessage } from '@/lib/auth/errors';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Mail, Lock, LogIn, Sparkles, Check } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login, isLoading } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Show safe error messages returned by the Google callback and remove the
  // code from the address bar so a refresh does not repeat it.
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const params = new URLSearchParams(window.location.search);
    const code = params.get('error');
    if (!code) return;

    const message = getAuthErrorMessage(code);
    window.history.replaceState({}, '', window.location.pathname);

    // Defer so the initial render is not followed by a synchronous cascading
    // state update in the effect.
    const timer = window.setTimeout(() => setError(message), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      await login(email, password);
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid email or password');
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f4f2ea] lg:grid lg:grid-cols-[1.05fr_.95fr]">
      <aside className="relative hidden min-h-screen overflow-hidden bg-[#1f2c21] p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div className="aesthetic-grid absolute inset-0 opacity-30" />
        <Link href="/" className="relative z-10 flex w-fit items-center gap-2 text-sm font-semibold">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10">
            <LogIn className="h-5 w-5 text-emerald-200" />
          </div>
          InterviewAI
        </Link>
        <div className="relative z-10 max-w-xl py-12">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-emerald-100">
            <Sparkles className="h-3.5 w-3.5" />
            A calmer way to prepare
          </div>
          <h1 className="text-4xl font-semibold leading-[1.08] tracking-[-.05em] xl:text-6xl">
            Walk into your next interview ready.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-white/65">
            Practice with realistic questions, find your rhythm, and make every round a little stronger.
          </p>
          <div className="mt-9 space-y-3">
            {['Practice at your own pace', 'Get actionable feedback', 'Build confidence with every session'].map((item) => (
              <p key={item} className="flex items-center gap-3 text-sm text-white/80">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-300/15 text-emerald-200">
                  <Check className="h-3 w-3" />
                </span>
                {item}
              </p>
            ))}
          </div>
        </div>
        <p className="relative z-10 text-xs text-white/45">Practice with purpose. Interview with confidence.</p>
      </aside>
      <section className="relative flex min-h-screen flex-col px-5 py-5 sm:px-8 lg:justify-center lg:px-12 xl:px-16">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(34,197,94,.10),transparent_25%),radial-gradient(circle_at_85%_75%,rgba(59,130,246,.06),transparent_24%)] lg:hidden" />
        <Link href="/" className="relative z-10 flex w-fit items-center gap-2 text-sm font-semibold lg:hidden">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
            <LogIn className="h-5 w-5 text-primary" />
          </div>
          InterviewAI
        </Link>
        <div className="relative z-10 flex flex-1 items-center justify-center py-8 lg:flex-none lg:py-0">
      <Card className="w-full max-w-[440px] border-border/80 bg-card/95 shadow-[0_24px_80px_rgba(15,23,42,.10)] backdrop-blur">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <div className="rounded-full bg-primary p-3">
              <LogIn className="h-6 w-6 text-primary-foreground" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
          <CardDescription>
            Sign in to your InterviewAI account
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <GoogleAuthButton disabled={isLoading} />
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">
                  or continue with email
                </span>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  required
                  disabled={isLoading}
                  autoComplete="email"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10"
                  required
                  disabled={isLoading}
                  autoComplete="current-password"
                />
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <Button
              type="submit"
              className="w-full"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign in'
              )}
            </Button>
            <p className="text-sm text-center text-muted-foreground">
              Don&apos;t have an account?{' '}
              <Link href="/register" className="text-primary hover:underline font-medium">
                Sign up
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
        </div>
      </section>
    </div>
  );
}
