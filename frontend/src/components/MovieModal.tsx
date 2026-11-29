import { useEffect, useState, type FormEvent } from 'react';
import { ApiError } from '../api';
import type { Movie, MoviePayload } from '../types';

interface MovieModalProps {
  movie: Movie | null;
  onClose: () => void;
  onSubmit: (payload: MoviePayload) => Promise<void>;
}

export function MovieModal({ movie, onClose, onSubmit }: MovieModalProps) {
  const [title, setTitle] = useState(movie?.title ?? '');
  const [genre, setGenre] = useState(movie?.genre ?? '');
  const [releaseYear, setReleaseYear] = useState(
    movie ? String(movie.releaseYear) : String(new Date().getFullYear())
  );
  const [rating, setRating] = useState(movie ? String(movie.rating) : '8');
  const [review, setReview] = useState(movie?.review ?? '');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Название фильма обязательно.');
      return;
    }

    const parsedYear = Number(releaseYear);
    if (!Number.isInteger(parsedYear) || parsedYear < 1800 || parsedYear > 2100) {
      setError('Год выпуска должен быть целым числом от 1800 до 2100.');
      return;
    }

    const parsedRating = Number(rating);
    if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 10) {
      setError('Оценка должна быть целым числом от 1 до 10.');
      return;
    }

    if (review.length > 1000) {
      setError('Отзыв не должен превышать 1000 символов.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        title: trimmedTitle,
        genre: genre.trim(),
        releaseYear: parsedYear,
        rating: parsedRating,
        review: review.trim(),
      });
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Не удалось сохранить фильм.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="movie-modal-title"
        className="w-full max-w-md bg-white border border-[#E5E5E5] p-6"
      >
        <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4 mb-5">
          <h2 id="movie-modal-title" className="text-base font-semibold text-[#111111]">
            {movie ? 'Редактировать фильм' : 'Добавить фильм'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-xs uppercase tracking-[0.08em] text-[#666666] hover:text-[#111111] cursor-pointer"
          >
            Закрыть
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="movie-title"
              className="block text-xs uppercase tracking-[0.06em] text-[#666666] mb-1.5"
            >
              Название *
            </label>
            <input
              id="movie-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              autoFocus
              className="w-full bg-white border border-[#E5E5E5] px-3 py-2 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
            />
          </div>

          <div>
            <label
              htmlFor="movie-genre"
              className="block text-xs uppercase tracking-[0.06em] text-[#666666] mb-1.5"
            >
              Жанр
            </label>
            <input
              id="movie-genre"
              type="text"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              placeholder="Драма, фантастика..."
              className="w-full bg-white border border-[#E5E5E5] px-3 py-2 text-sm text-[#111111] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#111111]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="movie-year"
                className="block text-xs uppercase tracking-[0.06em] text-[#666666] mb-1.5"
              >
                Год (1800–2100)
              </label>
              <input
                id="movie-year"
                type="number"
                min={1800}
                max={2100}
                value={releaseYear}
                onChange={(e) => setReleaseYear(e.target.value)}
                required
                className="font-mono-num w-full bg-white border border-[#E5E5E5] px-3 py-2 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
              />
            </div>

            <div>
              <label
                htmlFor="movie-rating"
                className="block text-xs uppercase tracking-[0.06em] text-[#666666] mb-1.5"
              >
                Оценка (1–10)
              </label>
              <input
                id="movie-rating"
                type="number"
                min={1}
                max={10}
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                required
                className="font-mono-num w-full bg-white border border-[#E5E5E5] px-3 py-2 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="movie-review"
                className="block text-xs uppercase tracking-[0.06em] text-[#666666]"
              >
                Отзыв
              </label>
              <span className="font-mono-num text-[11px] text-[#737373]">
                {review.length}/1000
              </span>
            </div>
            <textarea
              id="movie-review"
              rows={4}
              maxLength={1000}
              value={review}
              onChange={(e) => setReview(e.target.value)}
              placeholder="Короткие заметки о фильме..."
              className="w-full bg-white border border-[#E5E5E5] px-3 py-2 text-sm text-[#111111] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#111111] resize-y"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="border border-[#111111] bg-[#FAFAFA] px-3 py-2 text-xs text-[#111111] whitespace-pre-line leading-relaxed"
            >
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="bg-white border border-[#E5E5E5] px-4 py-2 text-xs uppercase tracking-[0.08em] text-[#111111] hover:border-[#111111] transition-colors cursor-pointer"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="bg-[#111111] text-white px-5 py-2 text-xs uppercase tracking-[0.08em] font-medium hover:bg-[#2A2A2A] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {submitting ? 'Сохранение...' : 'Сохранить'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
