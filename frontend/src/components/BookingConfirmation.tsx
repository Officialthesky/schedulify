import { format } from 'date-fns';

interface BookingConfirmationProps {
    professionalName: string;
    date: Date;
    time: string;
    onBookAnother?: () => void;
}

export function BookingConfirmation({
    professionalName,
    date,
    time,
    onBookAnother,
}: BookingConfirmationProps) {
    const startDate = new Date(time);
    const formattedDate = format(date, 'EEE, MMMM d, yyyy');
    const formattedTime = format(startDate, 'h:mm a');

    const endDate = new Date(startDate);
    endDate.setMinutes(endDate.getMinutes() + 30);

    const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
        `Appointment with ${professionalName}`
    )}&dates=${startDate.toISOString().replace(/[-:]/g, '').split('.')[0]}Z/${endDate
        .toISOString()
        .replace(/[-:]/g, '')
        .split('.')[0]}Z`;

    return (
        <div className="glass-card p-6 text-center scale-in max-w-md mx-auto">
            {/* Success Icon */}
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[var(--neon-mint)] to-[var(--neon-blue)] flex items-center justify-center mx-auto mb-5 shadow-lg">
                <svg className="w-8 h-8 text-[var(--bg-void)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
            </div>

            <h2 className="heading-display text-2xl mb-1">Confirmed!</h2>
            <p className="text-sm text-[var(--text-secondary)] mb-5">Your appointment is scheduled</p>

            {/* Details */}
            <div className="bg-[var(--bg-elevated)] rounded-xl p-4 mb-5 text-left">
                <div className="flex items-center gap-3 mb-3 pb-3 border-b border-[var(--border-subtle)]">
                    <div className="w-9 h-9 rounded-lg bg-[var(--bg-surface)] flex items-center justify-center">
                        <svg className="w-4 h-4 text-[var(--text-secondary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                    </div>
                    <div>
                        <p className="text-xs text-[var(--text-muted)]">With</p>
                        <p className="text-sm font-semibold text-[var(--text-primary)]">{professionalName}</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-[var(--bg-surface)] flex items-center justify-center">
                        <svg className="w-4 h-4 text-[var(--text-secondary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-[var(--text-primary)]">{formattedTime}</p>
                        <p className="text-xs text-[var(--text-muted)]">{formattedDate}</p>
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="space-y-2">
                <a href={googleCalendarUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary w-full py-2.5 text-sm">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11z" />
                    </svg>
                    Add to Calendar
                </a>
                {onBookAnother && (
                    <button onClick={onBookAnother} className="btn btn-secondary w-full py-2.5 text-sm">
                        Book Another
                    </button>
                )}
            </div>

            <p className="text-[10px] text-[var(--text-muted)] mt-4">Confirmation sent to your email</p>
        </div>
    );
}
