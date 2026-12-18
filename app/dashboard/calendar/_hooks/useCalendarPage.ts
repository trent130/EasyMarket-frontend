'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { calendarApi } from '@/services/api/calendarApi';
import type { CalendarEvent, CalendarEventInput } from '@/types/calendar';
import { emptyForm, pad, toDateKey } from '../_lib/calendar';

export type CalendarState = ReturnType<typeof useCalendarPage>;

/**
 * Month calendar with create/edit/delete for calendar events.
 * Clicking a day creates an event; clicking a chip edits it.
 */
export function useCalendarPage() {
  const [currentDate, setCurrentDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [form, setForm] = useState<CalendarEventInput>(emptyForm(''));
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Guards against a slow response for an old month overwriting a newer one.
  const requestIdRef = useRef(0);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const fetchEvents = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setIsLoading(true);
    setError(null);
    try {
      const data = await calendarApi.getEvents({ month: month + 1, year });
      if (requestId !== requestIdRef.current) return;
      setEvents(data);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setEvents([]);
      setError(err instanceof Error ? err.message : 'Failed to load calendar events.');
    } finally {
      if (requestId === requestIdRef.current) setIsLoading(false);
    }
  }, [month, year]);

  useEffect(() => {
    void fetchEvents();
  }, [fetchEvents]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const event of events) {
      const dayEvents = map.get(event.date);
      if (dayEvents) {
        dayEvents.push(event);
      } else {
        map.set(event.date, [event]);
      }
    }
    return map;
  }, [events]);

  const monthPrefix = `${year}-${pad(month + 1)}`;
  const monthEvents = useMemo(
    () => events.filter((event) => event.date.startsWith(monthPrefix)),
    [events, monthPrefix]
  );

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const totalCells = Math.ceil((firstDayOfMonth + daysInMonth) / 7) * 7;
  const todayKey = toDateKey(new Date());

  const goToMonth = (offset: number) => {
    // Mark loading before the date change so the render for the new month
    // never shows the previous month's "no events" empty state.
    setIsLoading(true);
    setCurrentDate((previous) => new Date(previous.getFullYear(), previous.getMonth() + offset, 1));
  };

  const goToToday = () => {
    const now = new Date();
    // Already on the current month: the date does not change, so the
    // fetch effect will not re-run. Refresh explicitly instead of leaving
    // the calendar on its loading skeleton.
    if (now.getFullYear() === year && now.getMonth() === month) {
      void fetchEvents();
      return;
    }
    setIsLoading(true);
    setCurrentDate(new Date(now.getFullYear(), now.getMonth(), 1));
  };

  const defaultCreateDate = (): string => {
    const today = new Date();
    return today.getFullYear() === year && today.getMonth() === month
      ? toDateKey(today)
      : toDateKey(new Date(year, month, 1));
  };

  const openCreateDialog = (dateKey: string) => {
    setEditingEvent(null);
    setConfirmDelete(false);
    setForm(emptyForm(dateKey));
    setDialogOpen(true);
  };

  const openEditDialog = (event: CalendarEvent) => {
    setEditingEvent(event);
    setConfirmDelete(false);
    setForm({
      title: event.title,
      description: event.description ?? '',
      date: event.date,
      event_type: event.event_type,
    });
    setDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingEvent(null);
    setConfirmDelete(false);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload: CalendarEventInput = {
      title: form.title.trim(),
      description: form.description.trim(),
      date: form.date,
      event_type: form.event_type,
    };
    if (!payload.title || !payload.date) {
      toast.error('Title and date are required.');
      return;
    }

    setIsSaving(true);
    try {
      if (editingEvent) {
        await calendarApi.updateEvent(editingEvent.id, payload);
        toast.success('Event updated.');
      } else {
        await calendarApi.createEvent(payload);
        toast.success('Event created.');
      }
      closeDialog();
      await fetchEvents();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save the event.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!editingEvent) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }

    setIsSaving(true);
    try {
      await calendarApi.deleteEvent(editingEvent.id);
      toast.success('Event deleted.');
      closeDialog();
      await fetchEvents();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not delete the event.');
    } finally {
      setIsSaving(false);
    }
  };

  return {
    year,
    month,
    eventsByDate,
    monthEvents,
    daysInMonth,
    firstDayOfMonth,
    totalCells,
    todayKey,
    isLoading,
    error,
    fetchEvents,
    goToMonth,
    goToToday,
    defaultCreateDate,
    openCreateDialog,
    openEditDialog,
    dialogOpen,
    setDialogOpen,
    editingEvent,
    form,
    setForm,
    isSaving,
    confirmDelete,
    closeDialog,
    handleSubmit,
    handleDelete,
  };
}
