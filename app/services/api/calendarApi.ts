import { apiClient } from '@/services/api-client';
import { handleApiError } from '@/utils/errorHandling';
import { fetchAllPages } from './pagination';
import type {
  CalendarEvent,
  CalendarEventFilters,
  CalendarEventInput,
} from '@/types/calendar';

const EVENTS_ENDPOINT = '/calendar/events/';

const eventDetailEndpoint = (id: string): string => `${EVENTS_ENDPOINT}${id}/`;

export const calendarApi = {
  /**
   * Lists events. `month`/`year` are optional filters; the calendar page also
   * filters by date client-side so it stays correct if the backend ignores them.
   */
  async getEvents(params: CalendarEventFilters = {}): Promise<CalendarEvent[]> {
    try {
      const response = await apiClient.get(EVENTS_ENDPOINT, { params });
      return fetchAllPages<CalendarEvent>(
        response.data,
        (url) => apiClient.get(url).then((page) => page.data)
      );
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async createEvent(event: CalendarEventInput): Promise<CalendarEvent> {
    try {
      const response = await apiClient.post<CalendarEvent>(EVENTS_ENDPOINT, event);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async updateEvent(id: string, event: Partial<CalendarEventInput>): Promise<CalendarEvent> {
    try {
      const response = await apiClient.patch<CalendarEvent>(eventDetailEndpoint(id), event);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async deleteEvent(id: string): Promise<void> {
    try {
      await apiClient.delete(eventDetailEndpoint(id));
    } catch (error) {
      throw handleApiError(error);
    }
  },
};

export type CalendarApi = typeof calendarApi;
