/**
 * HTTP client used by the frontend API modules.
 *
 * Authentication uses HttpOnly cookies. Legacy Bearer tokens stored by older
 * versions of the app are still attached when present so existing sessions keep
 * working until they expire.
 */

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8003'
).replace(/\/+$/, '');

const TOKEN_KEY = 'auth_token';
const SESSION_EXPIRED_EVENT = 'interviewai:session-expired';

const NO_REFRESH_PATHS = new Set([
  '/api/v1/auth/login',
  '/api/v1/auth/register',
  '/api/v1/auth/refresh',
  '/api/v1/auth/logout',
  '/api/v1/auth/google/login',
  '/api/v1/auth/google/callback',
]);

let refreshPromise: Promise<boolean> | null = null;

function getLegacyToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

function clearLegacyToken(): void {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(TOKEN_KEY);
  }
}

function buildUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

function buildHeaders(extra?: HeadersInit): Headers {
  const headers = new Headers(extra);
  const token = getLegacyToken();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  return headers;
}

async function parseError(response: Response): Promise<Error> {
  let message = response.statusText || `Request failed with status ${response.status}`;

  try {
    const data = await response.json();
    const detail = data?.detail ?? data?.message;

    if (typeof detail === 'string') {
      message = detail;
    } else if (Array.isArray(detail)) {
      message = detail
        .map((item: unknown) => {
          const entry = item as { loc?: unknown; msg?: unknown };
          const location = Array.isArray(entry.loc) ? entry.loc.join('.') : '';
          const text =
            typeof entry.msg === 'string' ? entry.msg : 'Invalid value';
          return location ? `${location}: ${text}` : text;
        })
        .filter(Boolean)
        .join('; ');
    }
  } catch {
    // Response body was not JSON - keep the status text.
  }

  return new Error(message);
}

async function refreshSession(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const response = await fetch(buildUrl('/api/v1/auth/refresh'), {
          method: 'POST',
          credentials: 'include',
          cache: 'no-store',
        });
        return response.ok;
      } catch {
        return false;
      }
    })().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}

interface RequestOptions {
  retryAuth?: boolean;
  suppressSessionExpired?: boolean;
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  extraHeaders?: HeadersInit,
  options?: RequestOptions
): Promise<T> {
  const headers = buildHeaders(extraHeaders);

  let payload: BodyInit | undefined;
  if (body instanceof FormData) {
    payload = body;
  } else if (body !== undefined) {
    headers.set('Content-Type', 'application/json');
    payload = JSON.stringify(body);
  }

  const performFetch = () =>
    fetch(buildUrl(path), {
      method,
      headers,
      body: payload,
      credentials: 'include',
      cache: 'no-store',
    });

  let response = await performFetch();

  const mayRefresh =
    options?.retryAuth !== false && !NO_REFRESH_PATHS.has(path);

  if (response.status === 401 && mayRefresh) {
    const refreshed = await refreshSession();
    if (refreshed) {
      response = await performFetch();
    }
  }

  if (!response.ok) {
    if (response.status === 401) {
      clearLegacyToken();
      if (
        typeof window !== 'undefined' &&
        !options?.suppressSessionExpired &&
        path !== '/api/v1/auth/me' &&
        !NO_REFRESH_PATHS.has(path)
      ) {
        window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
      }
    }
    throw await parseError(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  if (!text) return undefined as T;

  try {
    return JSON.parse(text) as T;
  } catch {
    return text as unknown as T;
  }
}

export const apiClient = {
  get<T>(path: string, options?: RequestOptions): Promise<T> {
    return request<T>('GET', path, undefined, undefined, options);
  },

  post<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T> {
    return request<T>('POST', path, body, undefined, options);
  },

  put<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T> {
    return request<T>('PUT', path, body, undefined, options);
  },

  patch<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T> {
    return request<T>('PATCH', path, body, undefined, options);
  },

  delete<T = void>(path: string, options?: RequestOptions): Promise<T> {
    return request<T>('DELETE', path, undefined, undefined, options);
  },

  /**
   * Upload a single file using multipart/form-data.
   * Uses XMLHttpRequest so upload progress can be reported.
   */
  uploadFile<T>(
    path: string,
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', buildUrl(path));
      xhr.withCredentials = true;

      const token = getLegacyToken();
      if (token) {
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      }

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && onProgress) {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          if (!xhr.responseText) {
            resolve(undefined as T);
            return;
          }
          try {
            resolve(JSON.parse(xhr.responseText) as T);
          } catch {
            resolve(xhr.responseText as unknown as T);
          }
          return;
        }

        if (xhr.status === 401 && typeof window !== 'undefined') {
          clearLegacyToken();
          window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
        }

        let message = xhr.statusText || `Upload failed with status ${xhr.status}`;
        try {
          const data = JSON.parse(xhr.responseText);
          if (typeof data?.detail === 'string') message = data.detail;
        } catch {
          // Keep the status text.
        }
        reject(new Error(message));
      };

      xhr.onerror = () => reject(new Error('Network error while uploading file'));

      const formData = new FormData();
      formData.append('file', file);
      xhr.send(formData);
    });
  },
};

export { API_BASE_URL, TOKEN_KEY, SESSION_EXPIRED_EVENT };
