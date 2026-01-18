import { useState } from 'react';
import {
    format,
    startOfMonth,
    endOfMonth,
    eachDayOfInterval,
    isSameDay,
    addMonths,
    subMonths,
    isToday,
    isBefore,
    startOfDay,
} from 'date-fns';

interface CalendarPickerProps {
    selectedDate: Date | null;
    onSelect: (date: Date) => void;
    minDate?: Date;
    maxDate?: Date;
}

export function CalendarPicker({
    selectedDate,
    onSelect,
    minDate = new Date(),
    maxDate,
}: CalendarPickerProps) {
    const [currentMonth, setCurrentMonth] = useState(new Date());

    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
    const startDayOfWeek = monthStart.getDay();
    const paddingDays = Array(startDayOfWeek).fill(null);

    const isDateDisabled = (date: Date) => {
        const dayStart = startOfDay(date);
        if (isBefore(dayStart, startOfDay(minDate))) return true;
        if (maxDate && isBefore(maxDate, dayStart)) return true;
        return false;
    };

    return (
        <div className="glass-card p-4 fade-in-up">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <button
                    onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                    className="w-8 h-8 rounded-lg flex items-center justify-center bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] transition-all"
                >
                    <svg className="w-4 h-4 text-[var(--text-secondary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                </button>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    {format(currentMonth, 'MMMM yyyy')}
                </h3>
                <button
                    onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                    className="w-8 h-8 rounded-lg flex items-center justify-center bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] transition-all"
                >
                    <svg className="w-4 h-4 text-[var(--text-secondary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                </button>
            </div>

            {/* Day names */}
            <div className="grid grid-cols-7 gap-0.5 mb-2">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
                    <div key={i} className="text-center text-[10px] font-semibold text-[var(--text-muted)] py-1">
                        {day}
                    </div>
                ))}
            </div>

            {/* Days grid */}
            <div className="grid grid-cols-7 gap-0.5">
                {paddingDays.map((_, index) => (
                    <div key={`pad-${index}`} className="w-9 h-9" />
                ))}
                {days.map((day) => {
                    const disabled = isDateDisabled(day);
                    const selected = selectedDate && isSameDay(day, selectedDate);
                    const todayDate = isToday(day);

                    return (
                        <button
                            key={day.toISOString()}
                            onClick={() => !disabled && onSelect(day)}
                            disabled={disabled}
                            className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-medium transition-all
                                ${disabled ? 'text-[var(--text-disabled)] cursor-not-allowed' : 'hover:bg-[var(--bg-elevated)] cursor-pointer'}
                                ${selected ? 'bg-gradient-to-br from-[var(--neon-mint)] to-[var(--neon-blue)] text-[var(--bg-void)] shadow-lg' : ''}
                                ${todayDate && !selected ? 'text-[var(--neon-mint)] font-bold' : 'text-[var(--text-secondary)]'}
                            `}
                        >
                            {format(day, 'd')}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
