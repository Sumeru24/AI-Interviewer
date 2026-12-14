/**
 * Authentication API endpoints and shared types.
 */

import { API_BASE_URL, apiClient } from './client';

export interface AuthUser {
  id: number;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  auth_provider: string;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
  last_login_at: string | null;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: AuthUser;
}

export const authApi = {
  me(): Promise<AuthUser> {
    return apiClient.get<AuthUser>('/api/v1/auth/me');
  },

  login(email: string, password: string): Promise<LoginResponse> {
    return apiClient.post<LoginResponse>('/api/v1/auth/login', {
      email,
      password,
    });
  },

  register(
    email: string,
    password: string,
    fullName?: string
  ): Promise<AuthUser> {
    return apiClient.post<AuthUser>('/api/v1/auth/register', {
      email,
      password,
      full_name: fullName || null,
    });
  },

  logout(): Promise<void> {
    return apiClient.post<void>('/api/v1/auth/logout');
  },

  googleLoginUrl(nextPath = '/dashboard'): string {
    return `${API_BASE_URL}/api/v1/auth/google/login?next=${encodeURIComponent(
      nextPath
    )}`;
  },
};
