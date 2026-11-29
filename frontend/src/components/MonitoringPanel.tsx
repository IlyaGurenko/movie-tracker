import { useCallback, useEffect, useState } from 'react';
import { ApiError, api } from '../api';
import type { ActuatorHealth, ActuatorMetricDetail } from '../types';

const KEY_METRICS = [
  'jvm.memory.used',
  'http.server.requests',
  'process.uptime',
  'system.cpu.usage',
];

function formatValue(value: unknown): string {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

function formatMetricValue(value: number, baseUnit?: string): string {
  if (baseUnit === 'bytes' && value >= 1024 * 1024) {
    return `${(value / (1024 * 1024)).toFixed(2)} MiB`;
  }
  if (Number.isInteger(value)) return String(value);
  return value.toFixed(4).replace(/\.?0+$/, '');
}

export function MonitoringPanel() {
  const [health, setHealth] = useState<ActuatorHealth | null>(null);
  const [info, setInfo] = useState<Record<string, unknown>>({});
  const [metricNames, setMetricNames] = useState<string[]>([]);
  const [keyMetrics, setKeyMetrics] = useState<ActuatorMetricDetail[]>([]);

  const [filter, setFilter] = useState('');
  const [selectedMetricName, setSelectedMetricName] = useState<string | null>(null);
  const [selectedMetric, setSelectedMetric] = useState<ActuatorMetricDetail | null>(null);
  const [metricLoading, setMetricLoading] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSelectedMetric = useCallback(async (name: string) => {
    setSelectedMetricName(name);
    setMetricLoading(true);
    try {
      const detail = await api.getActuatorMetricDetail(name);
      setSelectedMetric(detail);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError(`Не удалось загрузить метрику ${name}.`);
      }
    } finally {
      setMetricLoading(false);
    }
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [healthData, infoData, metricsList] = await Promise.all([
        api.getActuatorHealth(),
        api.getActuatorInfo(),
        api.getActuatorMetrics(),
      ]);

      setHealth(healthData);
      setInfo(infoData ?? {});
      const names = metricsList.names ?? [];
      setMetricNames(names);

      const availableKeyNames = KEY_METRICS.filter((name) => names.includes(name));
      if (availableKeyNames.length > 0) {
        const keyDetails = await Promise.all(
          availableKeyNames.map((name) => api.getActuatorMetricDetail(name).catch(() => null))
        );
        const validDetails = keyDetails.filter(
          (item): item is ActuatorMetricDetail => item !== null
        );
        setKeyMetrics(validDetails);

        if (!selectedMetricName && validDetails.length > 0) {
          setSelectedMetricName(validDetails[0].name);
          setSelectedMetric(validDetails[0]);
        } else if (selectedMetricName && names.includes(selectedMetricName)) {
          const detail = await api.getActuatorMetricDetail(selectedMetricName);
          setSelectedMetric(detail);
        }
      } else {
        setKeyMetrics([]);
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Не удалось загрузить данные мониторинга.');
      }
    } finally {
      setLoading(false);
    }
  }, [selectedMetricName]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const infoEntries = Object.entries(info);
  const componentEntries = health?.components ? Object.entries(health.components) : [];
  const filteredNames = metricNames.filter((name) =>
    name.toLowerCase().includes(filter.trim().toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E5E5E5] px-5 py-4 flex items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.12em] text-[#737373]">
            Spring Boot Actuator
          </p>
          <h2 className="text-base font-semibold text-[#111111]">
            Состояние и метрики
          </h2>
        </div>

        <button
          type="button"
          onClick={loadAll}
          disabled={loading}
          className="bg-[#111111] text-white px-4 py-2 text-xs uppercase tracking-[0.08em] font-medium hover:bg-[#2A2A2A] disabled:opacity-50 transition-colors cursor-pointer"
        >
          {loading ? 'Обновление...' : 'Обновить'}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="border border-[#111111] bg-white px-4 py-3 text-xs text-[#111111] whitespace-pre-line"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-white border border-[#E5E5E5] p-5">
          <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3 mb-4">
            <h3 className="text-xs uppercase tracking-[0.08em] text-[#666666]">
              Health
            </h3>
            <span className="font-mono-num text-xs font-medium px-2 py-0.5 border border-[#111111] text-[#111111]">
              {health?.status ?? '—'}
            </span>
          </div>

          {componentEntries.length === 0 ? (
            <p className="text-xs text-[#666666]">Компоненты не указаны.</p>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E5E5] text-[11px] uppercase tracking-[0.08em] text-[#737373]">
                  <th className="py-2 font-normal">Компонент</th>
                  <th className="py-2 font-normal text-right">Статус</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5] text-sm">
                {componentEntries.map(([name, component]) => (
                  <tr key={name}>
                    <td className="py-2.5 font-mono-num text-xs text-[#111111]">
                      {name}
                    </td>
                    <td className="py-2.5 font-mono-num text-xs text-right text-[#111111]">
                      {component.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="bg-white border border-[#E5E5E5] p-5">
          <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3 mb-4">
            <h3 className="text-xs uppercase tracking-[0.08em] text-[#666666]">
              Info
            </h3>
            <span className="font-mono-num text-[11px] text-[#737373]">
              /actuator/info
            </span>
          </div>

          {infoEntries.length === 0 ? (
            <p className="text-xs text-[#666666]">Дополнительная информация отсутствует.</p>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E5E5] text-[11px] uppercase tracking-[0.08em] text-[#737373]">
                  <th className="py-2 font-normal">Ключ</th>
                  <th className="py-2 font-normal text-right">Значение</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5]">
                {infoEntries.map(([key, value]) => (
                  <tr key={key}>
                    <td className="py-2.5 font-mono-num text-xs text-[#666666] align-top pr-3">
                      {key}
                    </td>
                    <td className="py-2.5 font-mono-num text-xs text-right text-[#111111] break-all">
                      {formatValue(value)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>

      {keyMetrics.length > 0 && (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {keyMetrics.map((metric) => {
            const primary = metric.measurements[0];
            return (
              <button
                key={metric.name}
                type="button"
                onClick={() => loadSelectedMetric(metric.name)}
                className={`text-left bg-white border p-4 transition-colors cursor-pointer ${
                  selectedMetricName === metric.name
                    ? 'border-[#111111]'
                    : 'border-[#E5E5E5] hover:border-[#111111]'
                }`}
              >
                <p className="font-mono-num text-[11px] text-[#666666] truncate mb-2">
                  {metric.name}
                </p>
                <p className="font-mono-num text-lg font-semibold text-[#111111]">
                  {primary ? formatMetricValue(primary.value, metric.baseUnit) : '—'}
                </p>
                <p className="font-mono-num text-[11px] text-[#737373] mt-1">
                  {primary?.statistic ?? ''}
                  {metric.baseUnit ? ` · ${metric.baseUnit}` : ''}
                </p>
              </button>
            );
          })}
        </section>
      )}

      <section className="bg-white border border-[#E5E5E5]">
        <div className="border-b border-[#E5E5E5] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-xs uppercase tracking-[0.08em] text-[#666666]">
              Метрики ({filteredNames.length} / {metricNames.length})
            </h3>
          </div>
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Поиск по имени метрики..."
            className="w-full sm:w-72 bg-white border border-[#E5E5E5] px-3 py-1.5 text-xs text-[#111111] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#111111]"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] divide-y md:divide-y-0 md:divide-x divide-[#E5E5E5]">
          <div className="max-h-80 overflow-y-auto divide-y divide-[#E5E5E5]">
            {filteredNames.length === 0 ? (
              <p className="p-4 text-xs text-[#666666]">Метрики не найдены.</p>
            ) : (
              filteredNames.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => loadSelectedMetric(name)}
                  className={`w-full text-left px-4 py-2.5 font-mono-num text-xs transition-colors cursor-pointer ${
                    selectedMetricName === name
                      ? 'bg-[#111111] text-white'
                      : 'bg-white text-[#111111] hover:bg-[#FAFAFA]'
                  }`}
                >
                  {name}
                </button>
              ))
            )}
          </div>

          <div className="p-5">
            {metricLoading ? (
              <p className="text-xs text-[#666666]">Загрузка метрики...</p>
            ) : !selectedMetric ? (
              <p className="text-xs text-[#666666]">
                Выберите метрику из списка слева, чтобы увидеть подробности.
              </p>
            ) : (
              <div className="space-y-4">
                <div>
                  <h4 className="font-mono-num text-sm font-semibold text-[#111111]">
                    {selectedMetric.name}
                  </h4>
                  <p className="text-xs text-[#666666] mt-1">
                    {selectedMetric.description || 'Описание отсутствует.'}
                  </p>
                  {selectedMetric.baseUnit && (
                    <p className="font-mono-num text-[11px] text-[#737373] mt-1">
                      Единица измерения: {selectedMetric.baseUnit}
                    </p>
                  )}
                </div>

                <table className="w-full text-left border-collapse border-t border-[#E5E5E5]">
                  <thead>
                    <tr className="border-b border-[#E5E5E5] text-[11px] uppercase tracking-[0.08em] text-[#737373]">
                      <th className="py-2 font-normal">Statistic</th>
                      <th className="py-2 font-normal text-right">Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E5]">
                    {selectedMetric.measurements.map((m) => (
                      <tr key={m.statistic}>
                        <td className="py-2 font-mono-num text-xs text-[#666666]">
                          {m.statistic}
                        </td>
                        <td className="py-2 font-mono-num text-xs text-right text-[#111111]">
                          {formatMetricValue(m.value, selectedMetric.baseUnit)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
