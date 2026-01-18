import { useState } from 'react';
import { format } from 'date-fns';

interface BookingFormProps {
    selectedDate: Date;
    selectedTime: string;
    professionalName: string;
    onSubmit: (data: {
        client_name: string;
        client_email: string;
        client_phone: string;
        client_notes: string;
    }) => Promise<void>;
    onBack: () => void;
}

export function BookingForm({
    selectedDate,
    selectedTime,
    professionalName,
    onSubmit,
    onBack,
}: BookingFormProps) {
    const [formData, setFormData] = useState({
        client_name: '',
        client_email: '',
        client_phone: '',
        client_notes: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);
        try {
            await onSubmit(formData);
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Booking failed');
        } finally {
            setIsSubmitting(false);
        }
    };

    const startDate = new Date(selectedTime);
    const formattedDate = format(selectedDate, 'EEE, MMM d');
    const formattedTime = format(startDate, 'h:mm a');

    return (
        <div className="glass-card p-5 fade-in-up">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <button onClick={onBack} className="btn btn-ghost py-1 px-2 text-sm">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Back
                </button>
                <div className="text-right">
                    <p className="text-sm font-semibold text-[var(--neon-mint)]">{formattedTime}</p>
                    <p className="text-xs text-[var(--text-muted)]">{formattedDate}</p>
                </div>
            </div>

            {error && (
                <div className="bg-[var(--neon-coral)]/10 border border-[var(--neon-coral)]/30 text-[var(--neon-coral)] rounded-lg p-2.5 mb-3 text-xs flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="label text-xs">Name *</label>
                        <input
                            type="text"
                            required
                            className="input py-2 text-sm"
                            placeholder="Your name"
                            value={formData.client_name}
                            onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="label text-xs">Email *</label>
                        <input
                            type="email"
                            required
                            className="input py-2 text-sm"
                            placeholder="you@email.com"
                            value={formData.client_email}
                            onChange={(e) => setFormData({ ...formData, client_email: e.target.value })}
                        />
                    </div>
                </div>

                <div>
                    <label className="label text-xs">Phone (WhatsApp)</label>
                    <input
                        type="tel"
                        className="input py-2 text-sm"
                        placeholder="+91 9876543210"
                        value={formData.client_phone}
                        onChange={(e) => setFormData({ ...formData, client_phone: e.target.value })}
                    />
                </div>

                <div>
                    <label className="label text-xs">Notes</label>
                    <textarea
                        className="input py-2 text-sm min-h-[60px] resize-none"
                        placeholder="Optional notes..."
                        value={formData.client_notes}
                        onChange={(e) => setFormData({ ...formData, client_notes: e.target.value })}
                    />
                </div>

                <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full py-2.5">
                    {isSubmitting ? (
                        <span className="flex items-center gap-2">
                            <div className="spinner !w-4 !h-4" />
                            Booking...
                        </span>
                    ) : (
                        <>
                            Book with {professionalName.split(' ')[0]}
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                        </>
                    )}
                </button>
            </form>
        </div>
    );
}
