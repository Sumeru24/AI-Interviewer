/**
 * HTTP client used by the frontend API modules.
 *
 * The backend runs on port 8003 when started through docker-compose, but the
 * base URL can be overridden with NEXT_PUBLIC_API_URL (see frontend/.env.local).
 */

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8003'
).replace(/\/+$/, '');

const TOKEN_KEY = 'auth_token';

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

function buildUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

function buildHeaders(extra?: HeadersInit): Headers {
  const headers = new Headers(extra);
  const token = getToken();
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
        .map((item: any) => {
          const location = Array.isArray(item?.loc) ? item.loc.join('.') : '';
          return location ? `${location}: ${item?.msg ?? 'Invalid value'}` : item?.msg;
        })
        .filter(Boolean)
        .join('; ');
    }
  } catch {
    // Response body was not JSON - keep the status text.
  }

  return new Error(message);
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  extraHeaders?: HeadersInit
): Promise<T> {
  const headers = buildHeaders(extraHeaders);

  let payload: BodyInit | undefined;
  if (body instanceof FormData) {
    payload = body;
  } else if (body !== undefined) {
    headers.set('Content-Type', 'application/json');
    payload = JSON.stringify(body);
  }

  const response = await fetch(buildUrl(path), {
    method,
    headers,
    body: payload,
    cache: 'no-store',
  });

  if (!response.ok) {
    if (response.status === 401 && typeof window !== 'undefined') {
      window.localStorage.removeItem(TOKEN_KEY);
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
  get<T>(path: string): Promise<T> {
    return request<T>('GET', path);
  },

  post<T>(path: string, body?: unknown): Promise<T> {
    return request<T>('POST', path, body);
  },

  put<T>(path: string, body?: unknown): Promise<T> {
    return request<T>('PUT', path, body);
  },

  patch<T>(path: string, body?: unknown): Promise<T> {
    return request<T>('PATCH', path, body);
  },

  delete<T = void>(path: string): Promise<T> {
    return request<T>('DELETE', path);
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

      const token = getToken();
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
          window.localStorage.removeItem(TOKEN_KEY);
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

export { API_BASE_URL, TOKEN_KEY };
