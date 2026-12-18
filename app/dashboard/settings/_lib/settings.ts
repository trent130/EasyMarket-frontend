export interface SessionInfo {
  id: string;
  ip_address: string;
  device: string;
  last_active: string;
  created_at: string;
  is_current: boolean;
}

export const ACCOUNT_TAB = 0;
export const NOTIFICATIONS_TAB = 1;
export const SECURITY_TAB = 2;
export const PAYMENT_TAB = 3;
export const APPEARANCE_TAB = 4;

export const getErrorMessage = (error: unknown, fallback: string): string =>
  error instanceof Error && error.message ? error.message : fallback;

export const formatDateTime = (value: string | undefined | null): string => {
  if (!value) return 'Unknown';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Unknown' : date.toLocaleString();
};
