import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { format, addDays } from 'date-fns';
import { CalendarPicker } from '../components/CalendarPicker';
import { TimeSlots } from '../components/TimeSlots';
import { BookingForm } from '../components/BookingForm';
import { BookingConfirmation } from '../components/BookingConfirmation';
import { usersApi, availabilityApi, appointmentsApi } from '../services/api';

interface Professional {
    id: number;
    username: string;
    full_name: string;
    bio?: string;
    profile_image_url?: string;
    timezone: string;
}

interface TimeSlot {
    start_time: string;
    end_time: string;
    available: boolean;
}

type BookingStep = 'select' | 'form' | 'confirmed';

export function BookingPage() {
    const { username } = useParams<{ username: string }>();
    const [professional, setProfessional] = useState<Professional | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [selectedTime, setSelectedTime] = useState<string | null>(null);
    const [slots, setSlots] = useState<TimeSlot[]>([]);
    const [isSlotsLoading, setIsSlotsLoading] = useState(false);
    const [step, setStep] = useState<BookingStep>('select');

    useEffect(() => {
        if (!username) return;
        usersApi
            .getPublicProfile(username)
            .then(({ data }) => {
                setProfessional(data);
                setIsLoading(false);
            })
            .catch(() => {
                setError('Professional not found');
                setIsLoading(false);
            });
    }, [username]);

    useEffect(() => {
        if (!username || !selectedDate) return;
        setIsSlotsLoading(true);
        setSelectedTime(null);
        const dateStr = format(selectedDate, 'yyyy-MM-dd');
        availabilityApi
            .getSlots(username, dateStr)
            .then(({ data }) => setSlots(data.slots))
            .catch(() => setSlots([]))
            .finally(() => setIsSlotsLoading(false));
    }, [username, selectedDate]);

    const handleBookingSubmit = async (clientData: {
        client_name: string;
        client_email: string;
        client_phone: string;
        client_notes: string;
    }) => {
        if (!username || !selectedTime) return;
        await appointmentsApi.create({ username, start_time: selectedTime, ...clientData });
        setStep('confirmed');
    };

    const handleBookAnother = () => {
        setSelectedDate(null);
        setSelectedTime(null);
        setSlots([]);
        setStep('select');
    };

    if (isLoading) {
        return (
            <div className="h-screen flex items-center justify-center">
                <div className="spinner" />
            </div>
        );
    }

    if (error || !professional) {
        return (
            <div className="h-screen flex items-center justify-center p-4">
                <div className="glass-card p-8 text-center max-w-sm">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-xl bg-[var(--neon-coral)]/10 flex items-center justify-center">
                        <svg className="w-8 h-8 text-[var(--neon-coral)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </div>
                    <h2 className="heading-display text-xl mb-2">Not Found</h2>
                    <p className="text-sm text-[var(--text-secondary)] mb-4">This booking page doesn't exist</p>
                    <Link to="/" className="btn btn-primary py-2 text-sm">Go Home</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="h-screen flex flex-col overflow-hidden p-4">
            <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full">
                {/* Professional Profile Header - Compact */}
                <div className="glass-card p-4 mb-4 flex-shrink-0 fade-in-up">
                    <div className="flex items-center gap-4">
                        {professional.profile_image_url ? (
                            <img src={professional.profile_image_url} alt={professional.full_name} className="w-14 h-14 rounded-xl object-cover border border-[var(--border-subtle)]" />
                        ) : (
                            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[var(--neon-mint)] to-[var(--neon-blue)] flex items-center justify-center text-[var(--bg-void)] text-xl font-bold">
                                {professional.full_name.charAt(0)}
                            </div>
                        )}
                        <div className="flex-1 min-w-0">
                            <h1 className="heading-display text-xl truncate">{professional.full_name}</h1>
                            <p className="text-xs text-[var(--text-muted)] flex items-center gap-1">
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                {professional.timezone}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 overflow-auto">
                    {step === 'confirmed' && selectedDate && selectedTime ? (
                        <BookingConfirmation
                            professionalName={professional.full_name}
                            date={selectedDate}
                            time={selectedTime}
                            onBookAnother={handleBookAnother}
                        />
                    ) : step === 'form' && selectedDate && selectedTime ? (
                        <BookingForm
                            selectedDate={selectedDate}
                            selectedTime={selectedTime}
                            professionalName={professional.full_name}
                            onSubmit={handleBookingSubmit}
                            onBack={() => setStep('select')}
                        />
                    ) : (
                        <>
                            <h2 className="text-sm font-semibold text-[var(--text-secondary)] mb-3 fade-in-up">Select Date & Time</h2>
                            <div className="grid md:grid-cols-2 gap-4">
                                <CalendarPicker
                                    selectedDate={selectedDate}
                                    onSelect={setSelectedDate}
                                    minDate={new Date()}
                                    maxDate={addDays(new Date(), 30)}
                                />
                                {selectedDate && (
                                    <div className="fade-in-up flex flex-col">
                                        <TimeSlots
                                            slots={slots}
                                            selectedSlot={selectedTime}
                                            onSelect={setSelectedTime}
                                            isLoading={isSlotsLoading}
                                        />
                                        {selectedTime && (
                                            <button onClick={() => setStep('form')} className="btn btn-primary w-full mt-3 py-2.5">
                                                Continue
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                                </svg>
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
