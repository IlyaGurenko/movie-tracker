import { useState, type FormEvent } from 'react';
import { ApiError, api } from '../api';
import type { UserRole } from '../types';

interface AuthFormProps {
  onSuccess: (username: string, role: UserRole) => void;
}

type AuthMode = 'login' | 'register';

export function AuthForm({ onSuccess }: AuthFormProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedUsername = username.trim();
    if (trimmedUsername.length < 3 || trimmedUsername.length > 50) {
      setError('Логин должен содержать от 3 до 50 символов.');
      return;
    }
    if (password.length < 8 || password.length > 50) {
      setError('Пароль должен содержать от 8 до 50 символов.');
      return;
    }

    setLoading(true);
    try {
      const tokens =
        mode === 'login'
          ? await api.login({ username: trimmedUsername, password })
          : await api.register({ username: trimmedUsername, password });
      onSuccess(trimmedUsername, tokens.role);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Не удалось выполнить запрос. Проверьте соединение с сервером.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm bg-white border border-[#E5E5E5] p-8">
        <div className="mb-8">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#666666] mb-2">
            Movie Tracker
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-[#111111]">
            Кинодневник
          </h1>
        </div>

        <div className="grid grid-cols-2 border border-[#E5E5E5] mb-6">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={`py-2 text-xs uppercase tracking-[0.08em] transition-colors cursor-pointer ${
              mode === 'login'
                ? 'bg-[#111111] text-white font-medium'
                : 'bg-white text-[#666666] hover:text-[#111111]'
            }`}
          >
            Вход
          </button>
          <button
            type="button"
            onClick={() => switchMode('register')}
            className={`py-2 text-xs uppercase tracking-[0.08em] border-l border-[#E5E5E5] transition-colors cursor-pointer ${
              mode === 'register'
                ? 'bg-[#111111] text-white font-medium'
                : 'bg-white text-[#666666] hover:text-[#111111]'
            }`}
          >
            Регистрация
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="auth-username"
              className="block text-xs uppercase tracking-[0.06em] text-[#666666] mb-1.5"
            >
              Логин
            </label>
            <input
              id="auth-username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="от 3 до 50 символов"
              required
              minLength={3}
              maxLength={50}
              className="w-full bg-white border border-[#E5E5E5] px-3 py-2 text-sm text-[#111111] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#111111]"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block text-xs uppercase tracking-[0.06em] text-[#666666] mb-1.5"
            >
              Пароль
            </label>
            <input
              id="auth-password"
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="от 8 до 50 символов"
              required
              minLength={8}
              maxLength={50}
              className="w-full bg-white border border-[#E5E5E5] px-3 py-2 text-sm text-[#111111] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#111111]"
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

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#111111] text-white py-2.5 text-xs uppercase tracking-[0.08em] font-medium hover:bg-[#2A2A2A] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {loading
              ? 'Подождите...'
              : mode === 'login'
                ? 'Войти'
                : 'Создать аккаунт'}
          </button>
        </form>
      </div>
    </div>
  );
}
