export function formatCurrency(amount: number, symbol = '₦'): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const formatted = Math.round(safe).toLocaleString('en-NG');
  return `${symbol}${formatted}`;
}

export function formatCompactCurrency(amount: number, symbol = '₦'): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (safe >= 1_000_000) {
    return `${symbol}${(safe / 1_000_000).toFixed(2)}M`;
  }
  if (safe >= 1_000) {
    return `${symbol}${(safe / 1_000).toFixed(1)}k`;
  }
  return `${symbol}${Math.round(safe).toLocaleString('en-NG')}`;
}

export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString('en-NG', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatShortDate(isoOrDate: string): string {
  const date = new Date(isoOrDate);
  if (Number.isNaN(date.getTime())) return isoOrDate;
  return date.toLocaleDateString('en-NG', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function isToday(isoString: string): boolean {
  const d = new Date(isoString);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

export function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${num}${rand}`;
}
