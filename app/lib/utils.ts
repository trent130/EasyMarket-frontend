import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number | string | undefined | null): string {
  const num = typeof price === 'string' ? parseFloat(price) : (price ?? 0);
  const safe = isNaN(num) ? 0 : num;
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })
    .format(safe)
    .replace(/KES|KSh/, 'Ksh');
}

export function formatDate(date: string | undefined | null): string {
  if (!date) {
    return 'Unknown';
  }

  try {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch (error) {
    throw new Error(`Invalid date format, ${error}`);
  }
}

export function formatNumber(num: number | undefined | null): string {
  if (num === undefined || num === null || isNaN(num)) {
    return '0';
  }

  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return num.toString();
}

export function getStockStatus(availableStock: number): { color: string; message: string } {
  if (availableStock > 10) {
    return { color: 'success', message: 'In Stock' };
  } else if (availableStock > 0) {
    return { color: 'warning', message: `Only ${availableStock} left` };
  }
  return { color: 'error', message: 'Out of Stock' };
}

export function getConditionInfo(condition: string): { label: string; color: string } {
  const conditionMap: Record<string, { label: string; color: string }> = {
    new: { label: 'New', color: 'success' },
    like_new: { label: 'Like New', color: 'primary' },
    good: { label: 'Good', color: 'info' },
    fair: { label: 'Fair', color: 'warning' },
  };
  return conditionMap[condition] || { label: condition, color: 'default' };
}
 