import type { ReactNode } from 'react';

interface ChartCardProps {
  title: string;
  loading: boolean;
  error: string | undefined;
  isEmpty: boolean;
  onRetry: () => void;
  children: ReactNode;
}

export function ChartCard({ title, loading, error, isEmpty, onRetry, children }: ChartCardProps) {
  return (
    <section className="chart-card">
      <h2 className="chart-card__title">{title}</h2>
      <div className="chart-card__body">
        {loading && <p className="chart-card__status">Loading…</p>}
        {!loading && error && (
          <div className="chart-card__status chart-card__status--error">
            <p>Failed to load data: {error}</p>
            <button type="button" onClick={onRetry}>
              Retry
            </button>
          </div>
        )}
        {!loading && !error && isEmpty && <p className="chart-card__status">No data yet.</p>}
        {!loading && !error && !isEmpty && children}
      </div>
    </section>
  );
}
