import { CalendarEvent } from '@/types/calendar';

// Calendar backend is not yet implemented.
// All methods are stubbed to return empty data so the UI does not crash.

export const calendarApi = {
  getEvents(): Promise<CalendarEvent[]> {
    return Promise.resolve([]);
  },

  createEvent(event: any): Promise<any> {
    return Promise.resolve(event);
  },

  updateEvent(_id: any, event: any): Promise<any> {
    return Promise.resolve(event);
  },

  deleteEvent(_id: any): Promise<unknown> {
    return Promise.resolve({});
  },
};

// TODO: implement this is in the backend
