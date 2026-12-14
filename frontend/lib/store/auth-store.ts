/**
 * Authentication state shared across the app.
 *
 * The browser session is stored in HttpOnly cookies. JavaScript never reads or
 * writes access/refresh tokens for new sessions. A legacy localStorage token is
 * removed after a successful cookie login.
 */

import { create } from 'zustand';
import { authApi, type AuthUser } from '@/lib/api/auth';
import { TOKEN_KEY } from '@/lib/api/client';

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;

  initialize: (force?: boolean) => Promise<void>;
  refreshUser: () => Promise<AuthUser | null>;
  fetchUser: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    fullName?: string
  ) => Promise<void>;
  logout: () => Promise<void>;
  clearSession: () => void;
  clearError: () => void;
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

function removeLegacyToken(): void {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(TOKEN_KEY);
  }
}

// Avoid duplicate bootstraps when Providers and ProtectedRoute both initialize.
let inFlightInitialize: Promise<void> | null = null;

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  isInitialized: false,
  error: null,

  initialize: async (force = false) => {
    if (get().isInitialized && !force) return;
    if (inFlightInitialize) return inFlightInitialize;

    const run = (async () => {
      set({ isLoading: true });

      try {
        const user = await authApi.me();
        set({
          user,
          isAuthenticated: true,
          isLoading: false,
          isInitialized: true,
          error: null,
        });
      } catch {
        set({
          user: null,
          isAuthenticated: false,
          isLoading: false,
          isInitialized: true,
          error: null,
        });
      }
    })();

    inFlightInitialize = run;
    try {
      await run;
    } finally {
      inFlightInitialize = null;
    }
  },

  refreshUser: async () => {
    set({ isLoading: true, error: null });

    try {
      const user = await authApi.me();
      set({
        user,
        isAuthenticated: true,
        isLoading: false,
        isInitialized: true,
        error: null,
      });
      return user;
    } catch {
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        isInitialized: true,
        error: null,
      });
      return null;
    }
  },

  fetchUser: async () => {
    await get().refreshUser();
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });

    try {
      const data = await authApi.login(email, password);
      const user = data.user ?? (await authApi.me());

      removeLegacyToken();
      set({
        user,
        isAuthenticated: true,
        isLoading: false,
        isInitialized: true,
        error: null,
      });
    } catch (error) {
      const message = errorMessage(error, 'Login failed');
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        isInitialized: true,
        error: message,
      });
      throw new Error(message);
    }
  },

  register: async (email, password, fullName) => {
    set({ isLoading: true, error: null });

    try {
      let user = await authApi.register(email, password, fullName);
      if (!user) {
        user = await authApi.me();
      }

      removeLegacyToken();
      set({
        user,
        isAuthenticated: true,
        isLoading: false,
        isInitialized: true,
        error: null,
      });
    } catch (error) {
      const message = errorMessage(error, 'Registration failed');
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        isInitialized: true,
        error: message,
      });
      throw new Error(message);
    }
  },

  logout: async () => {
    try {
      await authApi.logout();
    } catch {
      // Cookie clearing is best-effort if the API is temporarily unreachable.
    } finally {
      removeLegacyToken();
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        isInitialized: true,
        error: null,
      });
    }
  },

  clearSession: () => {
    removeLegacyToken();
    set({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      isInitialized: true,
      error: null,
    });
  },

  clearError: () => set({ error: null }),
}));
