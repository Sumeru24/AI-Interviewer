'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/sonner';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/lib/store/auth-store';
import { SESSION_EXPIRED_EVENT } from '@/lib/api/client';

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // 1 minute
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      })
  );

  // Restore the HttpOnly cookie session once the app is running in the browser.
  useEffect(() => {
    void useAuthStore.getState().initialize();
  }, []);

  // Drop all cached user data as soon as the session is no longer valid so a
  // different account never sees the previous account's data.
  useEffect(() => {
    const handleSessionExpired = () => {
      useAuthStore.getState().clearSession();
      queryClient.clear();
    };

    window.addEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
    return () => {
      window.removeEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
    };
  }, [queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster position="top-right" />
    </QueryClientProvider>
  );
}
