"use client";

import React, { useState, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import type { CalendarEvent } from '@/types/calendar';
import { calendarApi } from "@/services/api/calendarApi";
import { LoadingState } from '@/components/LoadingState';

/**
 * A calendar component that shows a grid of days in a month
 * and marks the days that have events with a colored dot.
 */
export default function CalendarPage() {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [events, setEvents] = useState<CalendarEvent[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                setIsLoading(true);
                const data = await calendarApi.getEvents();
                setEvents(data);
            } catch (err) {
                // Log error for debugging but don't show to user
                console.error('Failed to fetch calendar events:', err);
                // Keep empty events - component will render empty calendar
            } finally {
                setIsLoading(false);
            }
        };

        fetchEvents();
    }, []);

    const daysInMonth = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() + 1,
        0
    ).getDate();

    const firstDayOfMonth = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        1
    ).getDay();

    const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const previousMonth = () => {
        const newDate = new Date(currentDate);
        newDate.setMonth(newDate.getMonth() - 1);
        setCurrentDate(newDate);
    };

    const nextMonth = () => {
        const newDate = new Date(currentDate);
        newDate.setMonth(newDate.getMonth() + 1);
        setCurrentDate(newDate);
    };

    const getEventsForDay = (day: number): CalendarEvent[] => {
        return events.filter(event => {
            const eventDate = new Date(event.date);
            return eventDate.getDate() === day &&
                eventDate.getMonth() === currentDate.getMonth() &&
                eventDate.getFullYear() === currentDate.getFullYear();
        });
    };

    const renderCalendarDays = (): React.ReactNode[] => {
        const days: React.ReactNode[] = [];
        const totalDays = firstDayOfMonth + daysInMonth;
        const weeks = Math.ceil(totalDays / 7);

        for (let i = 0; i < weeks * 7; i++) {
            const dayNumber = i - firstDayOfMonth + 1;
            const isCurrentMonth = dayNumber > 0 && dayNumber <= daysInMonth;
            const dayEvents = isCurrentMonth ? getEventsForDay(dayNumber) : [];

            days.push(
                <div
                    key={i}
                    className={`min-h-[120px] border border-border p-2 ${
                        isCurrentMonth 
                            ? 'bg-card text-card-foreground' 
                            : 'bg-muted/50 text-muted-foreground'
                    }`}
                >
                    {isCurrentMonth && (
                        <>
                            <span className="text-sm text-muted-foreground">{dayNumber}</span>
                            <div className="mt-1 space-y-1">
                                {dayEvents.map(event => (
                                    <div
                                        key={event.id}
                                        className={`text-xs p-1 rounded truncate ${
                                            event.type === 'product_launch'
                                                ? 'bg-blue-500/20 text-blue-700 dark:text-blue-300 border border-blue-500/30'
                                                : event.type === 'sale'
                                                    ? 'bg-green-500/20 text-green-700 dark:text-green-300 border border-green-500/30'
                                                    : event.type === 'promotion'
                                                        ? 'bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30'
                                                        : 'bg-muted text-muted-foreground border border-border'
                                        }`}
                                        title={`${event.title}\n${event.description}`}
                                    >
                                        {event.title}
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </div>
            );
        }

        return days;
    };

    if (isLoading) {
        return <LoadingState variant="spinner" />;
    }

    return (
        <div className="space-y-6">
            <div className="card-surface rounded-3xl p-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex items-center space-x-4">
                    <Calendar className="w-6 h-6 text-primary dark:text-primary" />
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                            Calendar
                        </div>
                        <h2 className="mt-3 text-2xl font-semibold text-foreground font-display">Events overview</h2>
                    </div>
                </div>
                <div className="flex items-center space-x-4">
                    <button
                        onClick={previousMonth}
                        className="p-2 hover:bg-accent rounded-full transition-colors"
                    >
                        <ChevronLeft className="w-5 h-5 text-muted-foreground" />
                    </button>
                    <h3 className="text-xl font-semibold text-foreground">
                        {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                    </h3>
                    <button
                        onClick={nextMonth}
                        className="p-2 hover:bg-accent rounded-full transition-colors"
                    >
                        <ChevronRight className="w-5 h-5 text-muted-foreground" />
                    </button>
                </div>
            </div>

            <div className="card-surface rounded-3xl overflow-hidden">
                <div className="grid grid-cols-7 gap-px bg-border">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                        <div
                            key={day}
                            className="bg-muted py-2 text-center text-sm font-semibold text-muted-foreground"
                        >
                            {day}
                        </div>
                    ))}
                </div>
                <div className="grid grid-cols-7 gap-px bg-border">
                    {renderCalendarDays()}
                </div>
            </div>

            <div className="card-surface rounded-3xl p-4">
                <h4 className="text-lg font-semibold text-foreground mb-4">Event Types</h4>
                <div className="flex flex-wrap gap-4">
                    <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 rounded bg-blue-500 dark:bg-blue-400"></div>
                        <span className="text-sm text-muted-foreground">Product Launch</span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 rounded bg-green-500 dark:bg-green-400"></div>
                        <span className="text-sm text-muted-foreground">Sale</span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 rounded bg-purple-500 dark:bg-purple-400"></div>
                        <span className="text-sm text-muted-foreground">Promotion</span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 rounded bg-muted-foreground"></div>
                        <span className="text-sm text-muted-foreground">Other</span>
                    </div>
                </div>
            </div>
        </div>

    );
}
