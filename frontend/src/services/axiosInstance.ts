import axios from 'axios';
import { API_BASE_URL } from '@/config/constants';

export const AUTH_TOKEN_KEY = 'ts_power_tools_admin_token';
export const AUTH_USER_KEY = 'ts_power_tools_admin_user';
export const AUTH_UNAUTHORIZED_EVENT = 'ts-admin-unauthorized';

export const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    Accept: 'application/json',
  },
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const requestUrl = error.config?.url || '';
      const isLoginAttempt = requestUrl.includes('/auth/login');
      if (!isLoginAttempt) {
        localStorage.removeItem(AUTH_TOKEN_KEY);
        localStorage.removeItem(AUTH_USER_KEY);
        window.dispatchEvent(new CustomEvent(AUTH_UNAUTHORIZED_EVENT));
      }
    }
    return Promise.reject(error);
  }
);

/**
 * Normalizes paginated or list API responses across common Express payload shapes.
 */
export function normalizeListResponse<T>(
  raw: unknown,
  page = 1,
  limit = 12
): {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
} {
  const payload = raw as {
    data?: T[] | { items?: T[]; rows?: T[]; pagination?: Record<string, number> };
    items?: T[];
    pagination?: {
      page?: number;
      limit?: number;
      total?: number;
      totalPages?: number;
    };
  };

  let items: T[] = [];
  let pagination = {
    page,
    limit,
    total: 0,
    totalPages: 1,
  };

  if (Array.isArray(payload?.data)) {
    items = payload.data;
  } else if (payload?.data && typeof payload.data === 'object') {
    const nested = payload.data as {
      items?: T[];
      rows?: T[];
      pagination?: {
        page?: number;
        limit?: number;
        total?: number;
        totalPages?: number;
      };
    };
    items = nested.items || nested.rows || [];
    if (nested.pagination) {
      pagination = {
        page: nested.pagination.page ?? page,
        limit: nested.pagination.limit ?? limit,
        total: nested.pagination.total ?? items.length,
        totalPages:
          nested.pagination.totalPages ??
          Math.max(1, Math.ceil((nested.pagination.total ?? items.length) / limit)),
      };
    }
  } else if (Array.isArray(payload?.items)) {
    items = payload.items;
  } else if (Array.isArray(raw)) {
    items = raw as T[];
  }

  if (payload?.pagination) {
    pagination = {
      page: payload.pagination.page ?? page,
      limit: payload.pagination.limit ?? limit,
      total: payload.pagination.total ?? items.length,
      totalPages:
        payload.pagination.totalPages ??
        Math.max(1, Math.ceil((payload.pagination.total ?? items.length) / limit)),
    };
  } else if (pagination.total === 0 && items.length > 0) {
    pagination.total = items.length;
    pagination.totalPages = Math.max(1, Math.ceil(items.length / limit));
  }

  return { items, pagination };
}
