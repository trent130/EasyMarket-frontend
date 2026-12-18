import {
  type CalendarEventInput,
  type CalendarEventType,
} from '@/types/calendar';

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

export const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
export const WEEKDAY_NAMES = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
] as const;

export const EVENT_TYPE_STYLES: Record<CalendarEventType, { chip: string; dot: string }> = {
  product_launch: {
    chip: 'border-info/30 bg-info/20 text-info',
    dot: 'bg-info',
  },
  sale: {
    chip: 'border-success/30 bg-success/20 text-success',
    dot: 'bg-success',
  },
  promotion: {
    chip: 'border-warning/30 bg-warning/20 text-warning',
    dot: 'bg-warning',
  },
  other: {
    chip: 'border-border bg-muted text-muted-foreground',
    dot: 'bg-muted-foreground',
  },
};

export const pad = (value: number): string => String(value).padStart(2, '0');

/** `YYYY-MM-DD` in local time (never through UTC, to avoid off-by-one days). */
export const toDateKey = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const formatDateKey = (dateKey: string): string => {
  const [year, month, day] = dateKey.split('-').map(Number);
  if (!year || !month || !day) return dateKey;
  const date = new Date(year, month - 1, day);
  return `${WEEKDAY_NAMES[date.getDay()] ?? ''}, ${MONTH_NAMES[month - 1] ?? ''} ${day}, ${year}`;
};

export const emptyForm = (date: string): CalendarEventInput => ({
  title: '',
  description: '',
  date,
  event_type: 'other',
});
