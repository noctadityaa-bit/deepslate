import type { ApiErrorResponse, ApiSuccessResponse } from '../types/contracts';

const DEV_FALLBACK_API_BASE_URL = 'http://localhost:8000/api/v1';

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? DEV_FALLBACK_API_BASE_URL : '')
).replace(/\/+$/, '');

const TOKEN_STORAGE_KEY = 'deepslate_access_token';

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(
    message: string,
    status: number,
    code = 'API_ERROR',
    details?: unknown,
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function getStoredToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  auth?: boolean;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<ApiSuccessResponse<T>> {
  const { body, auth = true, headers: customHeaders, ...rest } = options;

  const headers = new Headers(customHeaders);
  if (body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (auth) {
    const token = getStoredToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  if (!API_BASE_URL) {
    throw new ApiClientError(
      'VITE_API_BASE_URL is not configured for this deployment.',
      0,
      'CONFIG_ERROR',
    );
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${API_BASE_URL}${normalizedPath}`;

  let response: Response;
  try {
    response = await fetch(url, {
      ...rest,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Network request failed';
    throw new ApiClientError(
      `Unable to reach backend (${message})`,
      0,
      'NETWORK_ERROR',
    );
  }

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const payload = isJson ? await response.json().catch(() => null) : null;

  if (!response.ok) {
    if (payload && typeof payload === 'object' && 'error' in payload) {
      const apiErr = payload as ApiErrorResponse;
      throw new ApiClientError(
        apiErr.error?.message || `Request failed with status ${response.status}`,
        response.status,
        apiErr.error?.code || 'API_ERROR',
        apiErr.error?.details,
      );
    }

    if (payload && typeof payload === 'object' && 'detail' in payload) {
      const detail = (payload as { detail: unknown }).detail;
      const msg =
        typeof detail === 'string'
          ? detail
          : 'Request validation failed';
      throw new ApiClientError(msg, response.status, 'VALIDATION_ERROR', detail);
    }

    throw new ApiClientError(
      `Request failed with status ${response.status}`,
      response.status,
      'HTTP_ERROR',
    );
  }

  if (!payload || typeof payload !== 'object' || !('data' in payload)) {
    throw new ApiClientError(
      'Unexpected response format from backend',
      response.status,
      'INVALID_RESPONSE',
    );
  }

  return payload as ApiSuccessResponse<T>;
}
