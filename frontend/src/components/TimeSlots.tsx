import { format } from 'date-fns';

interface TimeSlot {
    start_time: string;
    end_time: string;
    available: boolean;
}

interface TimeSlotsProps {
    slots: TimeSlot[];
    selectedSlot: string | null;
    onSelect: (startTime: string) => void;
    isLoading?: boolean;
}

export function TimeSlots({ slots, selectedSlot, onSelect, isLoading }: TimeSlotsProps) {
    if (isLoading) {
        return (
            <div className="glass-card p-4 fade-in flex-1">
                <div className="flex items-center justify-center gap-2 py-6">
                    <div className="spinner !w-4 !h-4" />
                    <span className="text-xs text-[var(--text-muted)]">Loading slots...</span>
                </div>
            </div>
        );
    }

    const availableSlots = slots.filter((s) => s.available);

    if (availableSlots.length === 0) {
        return (
            <div className="glass-card p-4 fade-in flex-1">
                <div className="text-center py-6">
                    <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-[var(--bg-elevated)] flex items-center justify-center">
                        <svg className="w-5 h-5 text-[var(--text-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">No slots available</p>
                </div>
            </div>
        );
    }

    return (
        <div className="glass-card p-4 fade-in flex-1">
            <h4 className="text-xs font-medium text-[var(--text-secondary)] mb-3">
                Available <span className="text-[var(--neon-mint)]">({availableSlots.length})</span>
            </h4>
            <div className="grid grid-cols-3 gap-1.5 max-h-[200px] overflow-y-auto">
                {availableSlots.map((slot) => {
                    const startDate = new Date(slot.start_time);
                    const timeStr = format(startDate, 'h:mm a');
                    const isSelected = selectedSlot === slot.start_time;

                    return (
                        <button
                            key={slot.start_time}
                            onClick={() => onSelect(slot.start_time)}
                            className={`py-2 px-2 rounded-lg text-xs font-medium transition-all border
                                ${isSelected
                                    ? 'bg-gradient-to-br from-[var(--neon-mint)] to-[var(--neon-blue)] text-[var(--bg-void)] border-transparent shadow-lg'
                                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--neon-blue)] hover:text-[var(--neon-blue)]'}
                            `}
                        >
                            {timeStr}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
