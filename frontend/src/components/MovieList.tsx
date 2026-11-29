import type { Movie } from '../types';

interface MovieListProps {
  movies: Movie[];
  loading: boolean;
  page: number;
  totalPages: number;
  totalElements: number;
  last: boolean;
  onEdit: (movie: Movie) => void;
  onDelete: (movie: Movie) => void;
  onPageChange: (nextPage: number) => void;
}

export function MovieList({
  movies,
  loading,
  page,
  totalPages,
  totalElements,
  last,
  onEdit,
  onDelete,
  onPageChange,
}: MovieListProps) {
  if (loading && movies.length === 0) {
    return (
      <div className="bg-white border border-[#E5E5E5] p-12 text-center text-sm text-[#666666]">
        Загрузка списка фильмов...
      </div>
    );
  }

  if (!loading && movies.length === 0) {
    return (
      <div className="bg-white border border-[#E5E5E5] p-12 text-center">
        <p className="text-sm text-[#111111] mb-1">Фильмы не найдены</p>
        <p className="text-xs text-[#666666]">
          Добавьте первый фильм или измените параметры фильтрации.
        </p>
      </div>
    );
  }

  const displayTotalPages = Math.max(totalPages, 1);

  return (
    <div>
      <div className="bg-white border border-[#E5E5E5]">
        <div className="hidden md:grid md:grid-cols-[2fr_1fr_84px_84px_2.2fr_150px] border-b border-[#E5E5E5] px-5 py-3 text-[11px] uppercase tracking-[0.08em] text-[#666666]">
          <span>Название</span>
          <span>Жанр</span>
          <span>Год</span>
          <span>Оценка</span>
          <span>Отзыв</span>
          <span className="text-right">Действия</span>
        </div>

        <ul className="divide-y divide-[#E5E5E5]">
          {movies.map((movie) => (
            <li
              key={movie.id}
              className="px-5 py-4 grid grid-cols-1 md:grid-cols-[2fr_1fr_84px_84px_2.2fr_150px] gap-2 md:gap-4 items-start hover:bg-[#FAFAFA] transition-colors"
            >
              <div className="font-medium text-sm text-[#111111] leading-snug">
                {movie.title}
              </div>

              <div className="text-xs text-[#666666] md:text-sm md:text-[#111111]">
                {movie.genre || '—'}
              </div>

              <div className="font-mono-num text-sm text-[#111111]">
                <span className="md:hidden text-xs text-[#666666] font-sans mr-1.5">Год:</span>
                {movie.releaseYear}
              </div>

              <div className="font-mono-num text-sm text-[#111111]">
                <span className="md:hidden text-xs text-[#666666] font-sans mr-1.5">Оценка:</span>
                {movie.rating}/10
              </div>

              <div className="text-xs text-[#525252] leading-relaxed break-words">
                {movie.review || '—'}
              </div>

              <div className="flex md:justify-end items-center gap-4 pt-1 md:pt-0">
                <button
                  type="button"
                  onClick={() => onEdit(movie)}
                  className="text-xs text-[#111111] underline underline-offset-4 decoration-[#D4D4D4] hover:decoration-[#111111] cursor-pointer"
                >
                  Изменить
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(movie)}
                  className="text-xs text-[#666666] hover:text-[#111111] underline underline-offset-4 decoration-transparent hover:decoration-[#111111] cursor-pointer"
                >
                  Удалить
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#666666]">
        <div className="font-mono-num">
          Всего записей: {totalElements} · Страница {page + 1} из {displayTotalPages}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page === 0 || loading}
            onClick={() => onPageChange(page - 1)}
            className="bg-white border border-[#E5E5E5] px-3 py-1.5 text-xs text-[#111111] hover:border-[#111111] disabled:opacity-40 disabled:hover:border-[#E5E5E5] transition-colors cursor-pointer disabled:cursor-default"
          >
            Назад
          </button>
          <button
            type="button"
            disabled={last || page + 1 >= displayTotalPages || loading}
            onClick={() => onPageChange(page + 1)}
            className="bg-white border border-[#E5E5E5] px-3 py-1.5 text-xs text-[#111111] hover:border-[#111111] disabled:opacity-40 disabled:hover:border-[#E5E5E5] transition-colors cursor-pointer disabled:cursor-default"
          >
            Вперёд
          </button>
        </div>
      </div>
    </div>
  );
}
