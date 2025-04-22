import { CalendarEvent } from '@/types/calendar';
import apiClient from '@/services/api-client';


export const calendarApi = {
  getEvents: async (): Promise<CalendarEvent[]> => {
    const response = await apiClient.get('/pages/calendar/events');
    return response.data;
  },

  createEvent: async (event: Omit<CalendarEvent, 'id'>): Promise<CalendarEvent> => {
    const response = await apiClient.post('/pages/calendar/events', event);
    return response.data;
  },

  updateEvent: async (id: string, event: Partial<CalendarEvent>): Promise<CalendarEvent> => {
    const response = await apiClient.put(`/pages/calendar/events/${id}`, event);
    return response.data;
  },

  deleteEvent: async (id: string): Promise<void> => {
    await apiClient.delete(`/pages/calendar/events/${id}`);
  },
};

// TODO: implement this is in the backend