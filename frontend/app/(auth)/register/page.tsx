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
import { Loader2, Mail, Lock, User, UserPlus, Sparkles, Check } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const { register, isLoading } = useAuthStore();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState<string | null>(null);

  // The Google callback sends failures to /login, but keep this page resilient
  // if it is ever linked with an error code as well.
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const params = new URLSearchParams(window.location.search);
    const code = params.get('error');
    if (!code) return;

    const message = getAuthErrorMessage(code);
    window.history.replaceState({}, '', window.location.pathname);

    const timer = window.setTimeout(() => setError(message), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    try {
      await register(formData.email, formData.password, formData.fullName);
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed. Please try again.');
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f4f2ea] lg:grid lg:grid-cols-[1.05fr_.95fr]">
      <aside className="relative hidden min-h-screen overflow-hidden bg-[#1f2c21] p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div className="aesthetic-grid absolute inset-0 opacity-30" />
        <Link href="/" className="relative z-10 flex w-fit items-center gap-2 text-sm font-semibold">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10">
            <UserPlus className="h-5 w-5 text-emerald-200" />
          </div>
          InterviewAI
        </Link>
        <div className="relative z-10 max-w-xl py-12">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-emerald-100">
            <Sparkles className="h-3.5 w-3.5" />
            Start with one practice round
          </div>
          <h1 className="text-4xl font-semibold leading-[1.08] tracking-[-.05em] xl:text-6xl">
            Your next opportunity deserves your best.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-white/65">
            Build a simple practice habit. Prepare for the role, answer with confidence, and learn from every session.
          </p>
          <div className="mt-9 space-y-3">
            {['Personalized interview practice', 'Voice and technical sessions', 'Feedback to guide your next attempt'].map((item) => (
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
            <UserPlus className="h-5 w-5 text-primary" />
          </div>
          InterviewAI
        </Link>
        <div className="relative z-10 flex flex-1 items-center justify-center py-8 lg:flex-none lg:py-0">
      <Card className="w-full max-w-[440px] border-border/80 bg-card/95 shadow-[0_24px_80px_rgba(15,23,42,.10)] backdrop-blur">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <div className="rounded-full bg-primary p-3">
              <UserPlus className="h-6 w-6 text-primary-foreground" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">Create an account</CardTitle>
          <CardDescription>
            Get started with InterviewAI today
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
                  or sign up with email
                </span>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="fullName"
                  type="text"
                  placeholder="John Doe"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="pl-10"
                  required
                  disabled={isLoading}
                  autoComplete="name"
                />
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
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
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
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="pl-10"
                  required
                  disabled={isLoading}
                  minLength={8}
                  autoComplete="new-password"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  className="pl-10"
                  required
                  disabled={isLoading}
                  autoComplete="new-password"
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
                  Creating account...
                </>
              ) : (
                'Create account'
              )}
            </Button>
            <p className="text-sm text-center text-muted-foreground">
              Already have an account?{' '}
              <Link href="/login" className="text-primary hover:underline font-medium">
                Sign in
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
