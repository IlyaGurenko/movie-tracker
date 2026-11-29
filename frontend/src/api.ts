import type {
  ActuatorHealth,
  ActuatorMetricDetail,
  ActuatorMetricsList,
  AuthCredentials,
  AuthTokens,
  Movie,
  MoviePage,
  MoviePayload,
  MovieQuery,
  UserRole,
} from './types';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/$/, '');

const STORAGE_KEYS = {
  accessToken: 'movie_tracker_access_token',
  refreshToken: 'movie_tracker_refresh_token',
  username: 'movie_tracker_username',
  role: 'movie_tracker_role',
} as const;

export class ApiError extends Error {
  status: number;
  fieldErrors?: Record<string, string>;

  constructor(message: string, status: number, fieldErrors?: Record<string, string>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export function getStoredSession(): {
  accessToken: string | null;
  refreshToken: string | null;
  username: string | null;
  role: UserRole | null;
} {
  const storedRole = localStorage.getItem(STORAGE_KEYS.role);
  const role: UserRole | null =
    storedRole === 'ROLE_ADMIN' || storedRole === 'ROLE_USER' ? storedRole : null;

  return {
    accessToken: localStorage.getItem(STORAGE_KEYS.accessToken),
    refreshToken: localStorage.getItem(STORAGE_KEYS.refreshToken),
    username: localStorage.getItem(STORAGE_KEYS.username),
    role,
  };
}

export function saveSession(tokens: AuthTokens, username?: string): void {
  localStorage.setItem(STORAGE_KEYS.accessToken, tokens.accessToken);
  localStorage.setItem(STORAGE_KEYS.refreshToken, tokens.refreshToken);
  if (tokens.role) {
    localStorage.setItem(STORAGE_KEYS.role, tokens.role);
  }
  if (username !== undefined) {
    localStorage.setItem(STORAGE_KEYS.username, username);
  }
}

export function clearSession(): void {
  localStorage.removeItem(STORAGE_KEYS.accessToken);
  localStorage.removeItem(STORAGE_KEYS.refreshToken);
  localStorage.removeItem(STORAGE_KEYS.username);
  localStorage.removeItem(STORAGE_KEYS.role);
}

let onSessionExpired: (() => void) | null = null;
export function setSessionExpiredHandler(handler: () => void): void {
  onSessionExpired = handler;
}

async function parseError(response: Response): Promise<ApiError> {
  let raw: unknown = null;
  try {
    raw = await response.json();
  } catch {
    return new ApiError(`Ошибка запроса (${response.status})`, response.status);
  }

  if (raw && typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    if (typeof obj.message === 'string' && obj.message.trim() !== '') {
      return new ApiError(obj.message, response.status);
    }

    const entries = Object.entries(obj).filter(
      ([, value]) => typeof value === 'string' && value.trim() !== ''
    ) as [string, string][];

    if (entries.length > 0) {
      const fieldErrors = Object.fromEntries(entries);
      const combined = entries.map(([field, msg]) => `${field}: ${msg}`).join('\n');
      return new ApiError(combined, response.status, fieldErrors);
    }
  }

  return new ApiError(`Ошибка запроса (${response.status})`, response.status);
}

let refreshPromise: Promise<boolean> | null = null;

async function refreshAccessToken(): Promise<boolean> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const { refreshToken } = getStoredSession();
    if (!refreshToken) return false;

    try {
      const response = await fetch(`${API_URL}/api/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      if (!response.ok) return false;
      const tokens = (await response.json()) as AuthTokens;
      saveSession(tokens);
      return true;
    } catch {
      return false;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

interface RequestOptions extends RequestInit {
  auth?: boolean;
  retryOn401?: boolean;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { auth = true, retryOn401 = true, headers, ...rest } = options;
  const { accessToken } = getStoredSession();

  const requestHeaders = new Headers(headers);
  if (rest.body && !requestHeaders.has('Content-Type')) {
    requestHeaders.set('Content-Type', 'application/json');
  }
  if (auth && accessToken) {
    requestHeaders.set('Authorization', `Bearer ${accessToken}`);
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers: requestHeaders,
  });

  if (response.status === 401 && auth && retryOn401) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      return request<T>(path, { ...options, retryOn401: false });
    }
    clearSession();
    onSessionExpired?.();
  }

  if (!response.ok) {
    throw await parseError(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const api = {
  async register(credentials: AuthCredentials): Promise<AuthTokens> {
    const tokens = await request<AuthTokens>('/api/auth/register', {
      method: 'POST',
      auth: false,
      body: JSON.stringify(credentials),
    });
    saveSession(tokens, credentials.username);
    return tokens;
  },

  async login(credentials: AuthCredentials): Promise<AuthTokens> {
    const tokens = await request<AuthTokens>('/api/auth/login', {
      method: 'POST',
      auth: false,
      body: JSON.stringify(credentials),
    });
    saveSession(tokens, credentials.username);
    return tokens;
  },

  async logout(): Promise<void> {
    const { refreshToken } = getStoredSession();
    try {
      if (refreshToken) {
        await request<void>('/api/auth/logout', {
          method: 'POST',
          retryOn401: false,
          body: JSON.stringify({ refreshToken }),
        });
      }
    } finally {
      clearSession();
    }
  },

  async getMovies(query: MovieQuery = {}): Promise<MoviePage> {
    const params = new URLSearchParams();
    params.set('page', String(query.page ?? 0));
    params.set('size', String(query.size ?? 10));
    if (query.sort) params.set('sort', query.sort);
    if (query.genre && query.genre.trim() !== '') params.set('genre', query.genre.trim());
    if (query.minRating && query.minRating.trim() !== '') params.set('minRating', query.minRating.trim());

    return request<MoviePage>(`/api/movies?${params.toString()}`);
  },

  async createMovie(payload: MoviePayload): Promise<Movie> {
    return request<Movie>('/api/movies', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async updateMovie(id: number, payload: MoviePayload): Promise<Movie> {
    return request<Movie>(`/api/movies/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async deleteMovie(id: number): Promise<void> {
    return request<void>(`/api/movies/${id}`, {
      method: 'DELETE',
    });
  },

  async getActuatorHealth(): Promise<ActuatorHealth> {
    return request<ActuatorHealth>('/actuator/health');
  },

  async getActuatorInfo(): Promise<Record<string, unknown>> {
    return request<Record<string, unknown>>('/actuator/info');
  },

  async getActuatorMetrics(): Promise<ActuatorMetricsList> {
    return request<ActuatorMetricsList>('/actuator/metrics');
  },

  async getActuatorMetricDetail(metricName: string): Promise<ActuatorMetricDetail> {
    return request<ActuatorMetricDetail>(`/actuator/metrics/${encodeURIComponent(metricName)}`);
  },
};
