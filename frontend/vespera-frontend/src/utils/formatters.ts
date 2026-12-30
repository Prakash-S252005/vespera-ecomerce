import type { ProductStatus } from '../types';

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safe);
}

export function getStockLabel(status: ProductStatus, quantity: number): string {
  if (status === 'OUT_OF_STOCK' || quantity <= 0) {
    return 'Out of Stock';
  }
  if (quantity <= 5) {
    return `Low Stock · ${quantity} left`;
  }
  return 'In Stock';
}

export function formatDateShort(iso?: string): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}
