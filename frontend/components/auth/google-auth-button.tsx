'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { authApi } from '@/lib/api/auth';
import { cn } from '@/lib/utils';

interface GoogleAuthButtonProps {
  nextPath?: string;
  disabled?: boolean;
  className?: string;
}

function GoogleLogo() {
  return (
    <svg
      aria-hidden="true"
      className="h-[18px] w-[18px] shrink-0"
      viewBox="0 0 18 18"
      focusable="false"
    >
      <path
        fill="#4285F4"
        d="M17.64 9.205c0-.638-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.614Z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.258c-.806.54-1.834.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A9 9 0 0 0 9 18Z"
      />
      <path
        fill="#FBBC05"
        d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A9 9 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.321 0 2.508.454 3.44 1.346l2.582-2.582C13.464.892 11.426 0 9 0A9 9 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z"
      />
    </svg>
  );
}

export function GoogleAuthButton({
  nextPath = '/dashboard',
  disabled = false,
  className,
}: GoogleAuthButtonProps) {
  const [isConnecting, setIsConnecting] = useState(false);

  const handleClick = () => {
    if (isConnecting || disabled) return;
    setIsConnecting(true);
    window.location.assign(authApi.googleLoginUrl(nextPath));
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      aria-label="Continue with Google"
      aria-busy={isConnecting}
      disabled={disabled || isConnecting}
      onClick={handleClick}
      className={cn(
        'h-11 w-full rounded-full border-[#dadce0] bg-white px-4 text-[#3c4043]',
        'shadow-none hover:bg-[#f8f9fa] hover:text-[#202124]',
        'focus-visible:border-[#dadce0] focus-visible:ring-[#4285f4]/30',
        'dark:border-[#5f6368] dark:bg-[#131314] dark:text-[#e3e3e3]',
        'dark:hover:bg-[#1f1f1f] dark:hover:text-white',
        className
      )}
    >
      {isConnecting ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          Connecting to Google...
        </>
      ) : (
        <>
          <GoogleLogo />
          Continue with Google
        </>
      )}
    </Button>
  );
}
