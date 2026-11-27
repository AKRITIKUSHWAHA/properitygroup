/**
 * Centralized API Client for NJS Property Group Frontend
 * Dynamically resolves to Railway live backend in production or localhost:5000 in dev
 * Automatically attaches Authorization Bearer token from localStorage
 */

export function getApiBaseUrl() {
  const envUrl = import.meta.env.VITE_API_URL;
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1';
    // When running in local development on localhost, route through Vite proxy (/api/v1) to permanently eliminate CORS
    if (isLocalhost) {
      return '/api/v1';
    }
    // If running in production / live domain (njspropertygroup.com, netlify, etc.)
    if (envUrl && envUrl.startsWith('https://') && !envUrl.includes('localhost')) {
      return envUrl;
    }
    return 'https://njs-proprty-group-production.up.railway.app/api/v1';
  }
  return '/api/v1';
}

export class ApiError extends Error {
  constructor(message, status = 500, errors = []) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

export async function apiRequest(endpoint, { method = 'GET', body, headers = {}, token, params } = {}) {
  const isAuthEndpoint =
    endpoint.includes('/auth/login') ||
    endpoint.includes('/auth/register') ||
    endpoint.includes('/auth/forgot-password');

  const authToken = !isAuthEndpoint
    ? token || (typeof localStorage !== 'undefined' ? localStorage.getItem('property_group_auth_token') : null)
    : null;
  let sessionUser = null;
  if (!isAuthEndpoint) {
    try {
      sessionUser = typeof localStorage !== 'undefined' ? JSON.parse(localStorage.getItem('property_group_user_session') || '{}') : null;
    } catch (err) {
      console.warn('Failed to parse session user from localStorage:', err);
    }
  }

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const clientTimezone =
    typeof Intl !== 'undefined' && Intl.DateTimeFormat
      ? Intl.DateTimeFormat().resolvedOptions().timeZone
      : null;

  const config = {
    method,
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      Accept: 'application/json',
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...(clientTimezone ? { 'x-client-timezone': clientTimezone } : {}),
      ...headers,
    },
  };

  if (body) {
    config.body = isFormData ? body : JSON.stringify(body);
  }

  const baseUrl = getApiBaseUrl();
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  let url = `${baseUrl}${cleanEndpoint}`;

  if (params) {
    let queryString = '';
    if (typeof params === 'string') {
      queryString = params.startsWith('?') ? params.slice(1) : params;
    } else if (params instanceof URLSearchParams) {
      queryString = params.toString();
    } else if (typeof params === 'object') {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== '') {
          searchParams.append(key, String(val));
        }
      });
      queryString = searchParams.toString();
    }
    if (queryString) {
      url += (url.includes('?') ? '&' : '?') + queryString;
    }
  }

  try {
    const response = await fetch(url, config);
    const contentType = response.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');
    const data = isJson ? await response.json() : await response.text();

    // Guard against static SPA hosts returning index.html for unmounted /api routes
    if (!isJson && (contentType.includes('text/html') || (typeof data === 'string' && /^\s*<!doctype|^\s*<html/i.test(data)))) {
      throw new ApiError('API endpoint unavailable on static host', 404);
    }

    if (!response.ok) {
      if (
        response.status === 401 &&
        typeof window !== 'undefined' &&
        !cleanEndpoint.startsWith('/auth/login') &&
        !cleanEndpoint.startsWith('/auth/register') &&
        !cleanEndpoint.startsWith('/auth/forgot-password') &&
        !cleanEndpoint.startsWith('/auth/reset-password') &&
        !cleanEndpoint.startsWith('/auth/activate')
      ) {
        try {
          localStorage.removeItem('property_group_auth_token');
          localStorage.removeItem('property_group_user_session');
          window.dispatchEvent(new CustomEvent('njs_auth_expired'));
        } catch {
          // Ignore storage errors
        }
      }
      const errorMessage = data?.message || data || `Request failed with status ${response.status}`;
      const apiErr = new ApiError(errorMessage, response.status, data?.errors || []);
      const retryHeader = response.headers.get('Retry-After');
      if (retryHeader || data?.retryAfter) {
        apiErr.retryAfter = Number(data?.retryAfter || retryHeader) || null;
      }
      throw apiErr;
    }

    return data?.data !== undefined ? data.data : data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    // Network or offline fallback
    throw new ApiError(error.message || 'Network connection to backend failed', 0);
  }
}

export const api = {
  get: (endpoint, options = {}) => apiRequest(endpoint, { ...options, method: 'GET' }),
  post: (endpoint, body, options = {}) => apiRequest(endpoint, { ...options, method: 'POST', body }),
  patch: (endpoint, body, options = {}) => apiRequest(endpoint, { ...options, method: 'PATCH', body }),
  put: (endpoint, body, options = {}) => apiRequest(endpoint, { ...options, method: 'PUT', body }),
  delete: (endpoint, options = {}) => apiRequest(endpoint, { ...options, method: 'DELETE' }),
};

export default api;

