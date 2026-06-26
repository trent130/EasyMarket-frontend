import { CalendarEvent } from '@/types/calendar';

// Calendar backend is not yet implemented.
// All methods are stubbed to return empty data so the UI does not crash.

export const calendarApi = {
  getEvents(): Promise<{ data: CalendarEvent[] }> {
    return Promise.resolve({ data: [] });
  },

  createEvent(event: any): Promise<{ data: any }> {
    return Promise.resolve({ data: event });
  },

  updateEvent(id: any, event: any): Promise<{ data: any }> {
    return Promise.resolve({ data: event });
  },

  deleteEvent(id: any): Promise<{ data: {} }> {
    return Promise.resolve({ data: {} });
  },
};

// TODO: implement this is in the backend
