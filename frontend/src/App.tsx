import { useCallback, useEffect, useState } from 'react';
import {
  ApiError,
  api,
  clearSession,
  getStoredSession,
  setSessionExpiredHandler,
} from './api';
import { AuthForm } from './components/AuthForm';
import { MonitoringPanel } from './components/MonitoringPanel';
import { MovieList } from './components/MovieList';
import { MovieModal } from './components/MovieModal';
import type { Movie, MoviePage, MoviePayload, UserRole } from './types';

const PAGE_SIZE = 10;
type ActiveTab = 'diary' | 'monitoring';

export function App() {
  const initialSession = getStoredSession();
  const [isAuthenticated, setIsAuthenticated] = useState(
    Boolean(initialSession.accessToken && initialSession.refreshToken)
  );
  const [username, setUsername] = useState(initialSession.username ?? '');
  const [role, setRole] = useState<UserRole | null>(initialSession.role);
  const [activeTab, setActiveTab] = useState<ActiveTab>('diary');

  const [moviePage, setMoviePage] = useState<MoviePage>({
    content: [],
    page: 0,
    size: PAGE_SIZE,
    totalElements: 0,
    totalPages: 0,
    last: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [page, setPage] = useState(0);
  const [genre, setGenre] = useState('');
  const [minRating, setMinRating] = useState('');
  const [sort, setSort] = useState('id,desc');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      setIsAuthenticated(false);
      setUsername('');
      setRole(null);
      setActiveTab('diary');
    });
  }, []);

  const loadMovies = useCallback(async () => {
    if (!isAuthenticated || activeTab !== 'diary') return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.getMovies({
        page,
        size: PAGE_SIZE,
        sort,
        genre,
        minRating,
      });
      setMoviePage(data);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Не удалось загрузить список фильмов.');
      }
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, activeTab, page, sort, genre, minRating]);

  useEffect(() => {
    loadMovies();
  }, [loadMovies]);

  const handleAuthSuccess = (loggedInUsername: string, userRole: UserRole) => {
    setUsername(loggedInUsername);
    setRole(userRole);
    setActiveTab('diary');
    setIsAuthenticated(true);
    setPage(0);
  };

  const handleLogout = async () => {
    await api.logout();
    clearSession();
    setIsAuthenticated(false);
    setUsername('');
    setRole(null);
    setActiveTab('diary');
    setMoviePage({
      content: [],
      page: 0,
      size: PAGE_SIZE,
      totalElements: 0,
      totalPages: 0,
      last: true,
    });
  };

  const handleOpenCreate = () => {
    setEditingMovie(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (movie: Movie) => {
    setEditingMovie(movie);
    setModalOpen(true);
  };

  const handleSaveMovie = async (payload: MoviePayload) => {
    if (editingMovie) {
      await api.updateMovie(editingMovie.id, payload);
    } else {
      await api.createMovie(payload);
    }
    await loadMovies();
  };

  const handleDeleteMovie = async (movie: Movie) => {
    if (!window.confirm(`Удалить «${movie.title}»?`)) return;
    setError(null);
    try {
      await api.deleteMovie(movie.id);
      if (moviePage.content.length === 1 && page > 0) {
        setPage((p) => p - 1);
      } else {
        await loadMovies();
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Не удалось удалить фильм.');
      }
    }
  };

  const handleResetFilters = () => {
    setGenre('');
    setMinRating('');
    setSort('id,desc');
    setPage(0);
  };

  if (!isAuthenticated) {
    return <AuthForm onSuccess={handleAuthSuccess} />;
  }

  const isAdmin = role === 'ROLE_ADMIN';
  const hasActiveFilters = genre !== '' || minRating !== '' || sort !== 'id,desc';

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111]">
      <header className="bg-white border-b border-[#E5E5E5]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 min-h-16 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-baseline gap-3">
            <h1 className="text-base font-semibold tracking-tight text-[#111111]">
              Кинодневник
            </h1>
            <span className="hidden sm:inline text-[11px] uppercase tracking-[0.12em] text-[#737373]">
              Movie Tracker
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 sm:gap-5">
            {isAdmin && (
              <nav aria-label="Разделы" className="flex border border-[#E5E5E5]">
                <button
                  type="button"
                  onClick={() => setActiveTab('diary')}
                  className={`px-3 py-1.5 text-xs uppercase tracking-[0.06em] transition-colors cursor-pointer ${
                    activeTab === 'diary'
                      ? 'bg-[#111111] text-white font-medium'
                      : 'bg-white text-[#666666] hover:text-[#111111]'
                  }`}
                >
                  Дневник
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('monitoring')}
                  className={`px-3 py-1.5 text-xs uppercase tracking-[0.06em] border-l border-[#E5E5E5] transition-colors cursor-pointer ${
                    activeTab === 'monitoring'
                      ? 'bg-[#111111] text-white font-medium'
                      : 'bg-white text-[#666666] hover:text-[#111111]'
                  }`}
                >
                  Мониторинг
                </button>
              </nav>
            )}

            <span className="text-xs text-[#666666]">
              {username || 'Пользователь'}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="border border-[#E5E5E5] bg-white px-3 py-1.5 text-xs uppercase tracking-[0.06em] text-[#111111] hover:border-[#111111] transition-colors cursor-pointer"
            >
              Выйти
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {isAdmin && activeTab === 'monitoring' ? (
          <MonitoringPanel />
        ) : (
          <>
            <div className="bg-white border border-[#E5E5E5] p-4 mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
                <div>
                  <label
                    htmlFor="filter-genre"
                    className="block text-[11px] uppercase tracking-[0.08em] text-[#666666] mb-1.5"
                  >
                    Жанр
                  </label>
                  <input
                    id="filter-genre"
                    type="text"
                    value={genre}
                    onChange={(e) => {
                      setGenre(e.target.value);
                      setPage(0);
                    }}
                    placeholder="Любой жанр"
                    className="w-full bg-white border border-[#E5E5E5] px-3 py-2 text-xs text-[#111111] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#111111]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="filter-rating"
                    className="block text-[11px] uppercase tracking-[0.08em] text-[#666666] mb-1.5"
                  >
                    Мин. оценка
                  </label>
                  <select
                    id="filter-rating"
                    value={minRating}
                    onChange={(e) => {
                      setMinRating(e.target.value);
                      setPage(0);
                    }}
                    className="font-mono-num w-full bg-white border border-[#E5E5E5] px-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#111111]"
                  >
                    <option value="">Любая</option>
                    {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((value) => (
                      <option key={value} value={String(value)}>
                        от {value}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="filter-sort"
                    className="block text-[11px] uppercase tracking-[0.08em] text-[#666666] mb-1.5"
                  >
                    Сортировка
                  </label>
                  <select
                    id="filter-sort"
                    value={sort}
                    onChange={(e) => {
                      setSort(e.target.value);
                      setPage(0);
                    }}
                    className="w-full bg-white border border-[#E5E5E5] px-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#111111]"
                  >
                    <option value="id,desc">Сначала новые</option>
                    <option value="id,asc">Сначала старые</option>
                    <option value="rating,desc">Оценка: по убыванию</option>
                    <option value="rating,asc">Оценка: по возрастанию</option>
                    <option value="releaseYear,desc">Год: новее</option>
                    <option value="releaseYear,asc">Год: старше</option>
                    <option value="title,asc">Название: А–Я</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="text-xs text-[#666666] hover:text-[#111111] underline underline-offset-4 cursor-pointer px-1 py-2"
                  >
                    Сбросить
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleOpenCreate}
                  className="bg-[#111111] text-white px-4 py-2 text-xs uppercase tracking-[0.08em] font-medium hover:bg-[#2A2A2A] transition-colors cursor-pointer"
                >
                  Добавить фильм
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-6 border border-[#111111] bg-white px-4 py-3 text-xs text-[#111111] whitespace-pre-line"
              >
                {error}
              </div>
            )}

            <MovieList
              movies={moviePage.content}
              loading={loading}
              page={moviePage.page}
              totalPages={moviePage.totalPages}
              totalElements={moviePage.totalElements}
              last={moviePage.last}
              onEdit={handleOpenEdit}
              onDelete={handleDeleteMovie}
              onPageChange={setPage}
            />
          </>
        )}
      </main>

      {modalOpen && (
        <MovieModal
          movie={editingMovie}
          onClose={() => setModalOpen(false)}
          onSubmit={handleSaveMovie}
        />
      )}
    </div>
  );
}

export default App;
