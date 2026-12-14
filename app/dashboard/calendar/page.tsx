"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, CalendarDays, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { toast } from 'sonner';

import { LoadingState } from '@/components/LoadingState';
import { AuthenticatedOnly } from '@/components/RoleGuard';
import { ErrorState } from '@/components/ui/error-state';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { calendarApi } from '@/services/api/calendarApi';
import {
    CALENDAR_EVENT_TYPES,
    type CalendarEvent,
    type CalendarEventInput,
    type CalendarEventType,
} from '@/types/calendar';
import { cn } from '@/lib/utils';

const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
] as const;

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const WEEKDAY_NAMES = [
    'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
] as const;

const EVENT_TYPE_STYLES: Record<CalendarEventType, { chip: string; dot: string }> = {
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

const pad = (value: number): string => String(value).padStart(2, '0');

/** `YYYY-MM-DD` in local time (never through UTC, to avoid off-by-one days). */
const toDateKey = (date: Date): string =>
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const formatDateKey = (dateKey: string): string => {
    const [year, month, day] = dateKey.split('-').map(Number);
    if (!year || !month || !day) return dateKey;
    const date = new Date(year, month - 1, day);
    return `${WEEKDAY_NAMES[date.getDay()] ?? ''}, ${MONTH_NAMES[month - 1] ?? ''} ${day}, ${year}`;
};

const emptyForm = (date: string): CalendarEventInput => ({
    title: '',
    description: '',
    date,
    event_type: 'other',
});

/**
 * Month calendar with create/edit/delete for calendar events.
 * Clicking a day creates an event; clicking a chip edits it.
 */
export default function CalendarPage() {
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

    return (
        <AuthenticatedOnly>
        <div className="space-y-6">
            <div className="card-surface rounded-3xl p-4 sm:p-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center gap-3 sm:gap-4">
                    <Calendar className="w-6 h-6 shrink-0 text-primary" />
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                            Calendar
                        </div>
                        <h2 className="mt-3 text-lg font-semibold text-foreground font-display">
                            Events overview
                        </h2>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    <Button variant="outline" size="sm" onClick={goToToday}>
                        Today
                    </Button>
                    <div className="flex items-center gap-1">
                        <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Previous month"
                            onClick={() => goToMonth(-1)}
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </Button>
                        <h3 className="min-w-[9.5rem] text-center text-base font-medium text-foreground">
                            {MONTH_NAMES[month] ?? ''} {year}
                        </h3>
                        <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Next month"
                            onClick={() => goToMonth(1)}
                        >
                            <ChevronRight className="w-5 h-5" />
                        </Button>
                    </div>
                    <Button size="sm" onClick={() => openCreateDialog(defaultCreateDate())}>
                        <Plus className="mr-1 h-4 w-4" />
                        New event
                    </Button>
                </div>
            </div>

            <div className="card-surface rounded-3xl overflow-hidden">
                {isLoading ? (
                    <div className="p-6">
                        <LoadingState
                            variant="skeleton"
                            count={5}
                            className="flex-col"
                            aria-label="Loading calendar events"
                        />
                    </div>
                ) : error ? (
                    <div className="p-6">
                        <ErrorState
                            title="Could not load events"
                            message={error}
                            onRetry={() => void fetchEvents()}
                        />
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-7 gap-px bg-border">
                            {WEEKDAY_LABELS.map((day) => (
                                <div
                                    key={day}
                                    className="bg-muted py-2 text-center text-xs sm:text-sm font-semibold text-muted-foreground"
                                >
                                    <span className="sm:hidden">{day.slice(0, 1)}</span>
                                    <span className="hidden sm:inline">{day}</span>
                                </div>
                            ))}
                        </div>
                        <div className="grid grid-cols-7 gap-px bg-border">
                            {Array.from({ length: totalCells }, (_, index) => {
                                const dayNumber = index - firstDayOfMonth + 1;
                                const isCurrentMonth = dayNumber > 0 && dayNumber <= daysInMonth;
                                if (!isCurrentMonth) {
                                    return (
                                        <div
                                            key={`empty-${index}`}
                                            className="min-h-[88px] sm:min-h-[120px] bg-muted/50 p-1 sm:p-2"
                                        />
                                    );
                                }

                                const dateKey = toDateKey(new Date(year, month, dayNumber));
                                const dayEvents = eventsByDate.get(dateKey) ?? [];
                                const isToday = dateKey === todayKey;

                                return (
                                    <div
                                        key={dateKey}
                                        role="button"
                                        tabIndex={0}
                                        aria-label={`Add event on ${formatDateKey(dateKey)}`}
                                        onClick={() => openCreateDialog(dateKey)}
                                        onKeyDown={(event) => {
                                            // Nested buttons (add, event chips) handle their own keys.
                                            if (event.target !== event.currentTarget) return;
                                            if (event.key === 'Enter' || event.key === ' ') {
                                                event.preventDefault();
                                                openCreateDialog(dateKey);
                                            }
                                        }}
                                        className="group relative min-h-[88px] sm:min-h-[120px] cursor-pointer bg-card p-1 sm:p-2 text-card-foreground transition-colors duration-fast ease-standard hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                                    >
                                        <div className="flex items-center justify-between gap-1">
                                            <span
                                                className={cn(
                                                    'inline-flex h-5 w-5 items-center justify-center rounded-full text-xs sm:text-sm text-muted-foreground',
                                                    isToday && 'bg-primary font-semibold text-primary-foreground'
                                                )}
                                            >
                                                {dayNumber}
                                            </span>
                                            <button
                                                type="button"
                                                aria-label={`Add event on ${formatDateKey(dateKey)}`}
                                                onClick={(event) => {
                                                    event.stopPropagation();
                                                    openCreateDialog(dateKey);
                                                }}
                                                className="rounded-sm p-0.5 text-muted-foreground opacity-100 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                                            >
                                                <Plus className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                        <div className="mt-1 space-y-1">
                                            {dayEvents.map((calendarEvent) => (
                                                <button
                                                    key={calendarEvent.id}
                                                    type="button"
                                                    title={`${calendarEvent.title}\n${calendarEvent.description}`}
                                                    onClick={(clickEvent) => {
                                                        clickEvent.stopPropagation();
                                                        openEditDialog(calendarEvent);
                                                    }}
                                                    className={cn(
                                                        'block w-full truncate rounded border px-1 py-0.5 text-left text-[10px] sm:text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                                                        EVENT_TYPE_STYLES[calendarEvent.event_type]?.chip ??
                                                            EVENT_TYPE_STYLES.other.chip
                                                    )}
                                                >
                                                    {calendarEvent.title}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}
            </div>

            {!isLoading && !error && monthEvents.length === 0 && (
                <div className="card-surface rounded-3xl">
                    <EmptyState
                        icon={CalendarDays}
                        title="No events this month"
                        description="Click any day in the grid to add an event, or start with today."
                        actionLabel="Add event"
                        onAction={() => openCreateDialog(defaultCreateDate())}
                    />
                </div>
            )}

            <div className="card-surface rounded-3xl p-4 sm:p-6">
                <h4 className="mb-4 text-lg font-semibold text-foreground">Event types</h4>
                <div className="flex flex-wrap gap-x-4 gap-y-2">
                    {CALENDAR_EVENT_TYPES.map(({ value, label }) => (
                        <div key={value} className="flex items-center space-x-2">
                            <div
                                className={cn('w-4 h-4 rounded', EVENT_TYPE_STYLES[value].dot)}
                                aria-hidden="true"
                            />
                            <span className="text-sm text-muted-foreground">{label}</span>
                        </div>
                    ))}
                </div>
            </div>

            <Dialog
                open={dialogOpen}
                onOpenChange={(open) => {
                    if (!open) closeDialog();
                    else setDialogOpen(true);
                }}
            >
                <DialogContent className="w-[calc(100%-2rem)] max-w-lg">
                    <DialogHeader>
                        <DialogTitle>{editingEvent ? 'Edit event' : 'New event'}</DialogTitle>
                        <DialogDescription>
                            {editingEvent
                                ? `Update or delete the event on ${formatDateKey(form.date)}.`
                                : 'Add an event to the calendar.'}
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="event-title">Title</Label>
                            <Input
                                id="event-title"
                                value={form.title}
                                maxLength={120}
                                required
                                placeholder="e.g. Textbook sale"
                                onChange={(event) =>
                                    setForm((previous) => ({ ...previous, title: event.target.value }))
                                }
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="event-date">Date</Label>
                            <Input
                                id="event-date"
                                type="date"
                                value={form.date}
                                required
                                onChange={(event) =>
                                    setForm((previous) => ({ ...previous, date: event.target.value }))
                                }
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="event-type">Event type</Label>
                            <Select
                                value={form.event_type}
                                onValueChange={(value) =>
                                    setForm((previous) => ({
                                        ...previous,
                                        event_type: value as CalendarEventType,
                                    }))
                                }
                            >
                                <SelectTrigger id="event-type">
                                    <SelectValue placeholder="Select a type" />
                                </SelectTrigger>
                                <SelectContent>
                                    {CALENDAR_EVENT_TYPES.map(({ value, label }) => (
                                        <SelectItem key={value} value={value}>
                                            {label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="event-description">Description</Label>
                            <Textarea
                                id="event-description"
                                value={form.description}
                                placeholder="Optional details about this event…"
                                onChange={(event) =>
                                    setForm((previous) => ({
                                        ...previous,
                                        description: event.target.value,
                                    }))
                                }
                            />
                        </div>

                        <DialogFooter className="gap-2 pt-2">
                            {editingEvent && (
                                <Button
                                    type="button"
                                    variant="destructive"
                                    onClick={() => void handleDelete()}
                                    disabled={isSaving}
                                    className="sm:mr-auto"
                                >
                                    {confirmDelete ? 'Confirm delete' : 'Delete'}
                                </Button>
                            )}
                            <Button type="button" variant="outline" onClick={closeDialog}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isSaving}>
                                {isSaving ? 'Saving…' : editingEvent ? 'Save changes' : 'Create event'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
        </AuthenticatedOnly>
    );
}
