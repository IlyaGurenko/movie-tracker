export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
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
