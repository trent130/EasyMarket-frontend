export type CalendarEventType =
  | 'product_launch'
  | 'sale'
  | 'promotion'
  | 'other';

/** Event shape returned by /api/calendar/events/. */
export interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  /** ISO calendar date, `YYYY-MM-DD`. */
  date: string;
  event_type: CalendarEventType;
  product_id: number | null;
  created_at: string;
}

/** Fields accepted when creating or updating an event. */
export interface CalendarEventInput {
  title: string;
  description: string;
  date: string;
  event_type: CalendarEventType;
  product_id?: number | null;
}

/** Optional filters for the events list endpoint. */
export interface CalendarEventFilters {
  /** 1-12. */
  month?: number;
  year?: number;
}

/** Every event type in the backend contract, with its display label. */
export const CALENDAR_EVENT_TYPES: ReadonlyArray<{
  value: CalendarEventType;
  label: string;
}> = [
  { value: 'product_launch', label: 'Product launch' },
  { value: 'sale', label: 'Sale' },
  { value: 'promotion', label: 'Promotion' },
  { value: 'other', label: 'Other' },
];
