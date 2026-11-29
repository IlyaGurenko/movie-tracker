export type UserRole = 'ROLE_USER' | 'ROLE_ADMIN';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  role: UserRole;
}

export interface AuthCredentials {
  username: string;
  password: string;
}

export interface Movie {
  id: number;
  title: string;
  genre: string;
  releaseYear: number;
  rating: number;
  review: string;
}

export interface MoviePayload {
  title: string;
  genre: string;
  releaseYear: number;
  rating: number;
  review: string;
}

export interface MoviePage {
  content: Movie[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface MovieQuery {
  page?: number;
  size?: number;
  sort?: string;
  genre?: string;
  minRating?: string;
}

export interface ActuatorHealthComponent {
  status: string;
  details?: Record<string, unknown>;
}

export interface ActuatorHealth {
  status: string;
  components?: Record<string, ActuatorHealthComponent>;
}

export interface ActuatorMetricsList {
  names: string[];
}

export interface ActuatorMeasurement {
  statistic: string;
  value: number;
}

export interface ActuatorMetricDetail {
  name: string;
  description?: string;
  baseUnit?: string;
  measurements: ActuatorMeasurement[];
}
