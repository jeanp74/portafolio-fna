import { formatCurrency } from '../utils/format.js';

export function StatCard({ label, value, isCurrency = false, accent = 'gold' }) {
  return (
    <article className={`stat-card stat-card-${accent}`}>
      <span>{label}</span>
      <strong>{isCurrency ? formatCurrency(value) : value}</strong>
    </article>
  );
}
