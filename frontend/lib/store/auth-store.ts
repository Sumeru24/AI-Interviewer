/**
 * Authentication state shared across the app.
 *
 * The JWT is persisted in localStorage under "auth_token" (the same key used
 * by ProtectedRoute) and is attached to requests by the API client.
 */

import { create } from 'zustand';
import { apiClient, TOKEN_KEY } from '@/lib/api/client';

export interface AuthUser {
  id: number;
  email: string;
  full_name: string | null;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
}

interface LoginResponse {
  access_token: string;
  token_type: string;
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  initialize: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    fullName?: string
  ) => Promise<void>;
  logout: () => void;
  fetchUser: () => Promise<void>;
  clearError: () => void;
}

function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

// Avoid firing concurrent /auth/me requests when both the app bootstrap and
// ProtectedRoute ask for the current user.
let inFlightUserFetch: Promise<void> | null = null;

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  initialize: async () => {
    const token = getStoredToken();
    if (!token) {
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
      return;
    }

    set({ token, isLoading: true, error: null });
    await get().fetchUser();
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });

    try {
      const data = await apiClient.post<LoginResponse>('/api/v1/auth/login', {
        email,
        password,
      });

      if (typeof window !== 'undefined') {
        window.localStorage.setItem(TOKEN_KEY, data.access_token);
      }
      set({ token: data.access_token });

      await get().fetchUser();

      if (!get().isAuthenticated) {
        throw new Error(get().error || 'Could not load your profile');
      }
    } catch (error) {
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(TOKEN_KEY);
      }
      const message = errorMessage(error, 'Login failed');
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: message,
      });
      throw new Error(message);
    }
  },

  register: async (email, password, fullName) => {
    set({ isLoading: true, error: null });

    try {
      await apiClient.post<AuthUser>('/api/v1/auth/register', {
        email,
        password,
        full_name: fullName || null,
      });

      // The register endpoint does not issue a token, so sign in right away.
      await get().login(email, password);
    } catch (error) {
      const message = errorMessage(error, 'Registration failed');
      set({ isLoading: false, error: message });
      throw new Error(message);
    }
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(TOKEN_KEY);
    }
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
  },

  fetchUser: async () => {
    if (inFlightUserFetch) return inFlightUserFetch;

    const run = (async () => {
      const token = get().token || getStoredToken();

      if (!token) {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        });
        return;
      }

      set({ token, isLoading: true, error: null });

      try {
        const user = await apiClient.get<AuthUser>('/api/v1/auth/me');
        set({
          user,
          token,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });
      } catch (error) {
        if (typeof window !== 'undefined') {
          window.localStorage.removeItem(TOKEN_KEY);
        }
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
          error: errorMessage(error, 'Session expired'),
        });
      }
    })();

    inFlightUserFetch = run;
    try {
      await run;
    } finally {
      inFlightUserFetch = null;
    }
  },

  clearError: () => set({ error: null }),
}));
