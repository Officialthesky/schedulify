import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { useAuth } from '../hooks/useAuth';
import { appointmentsApi } from '../services/api';

interface Appointment {
    id: number;
    client_name: string;
    client_email: string;
    start_time: string;
    end_time: string;
    status: string;
}

export function DashboardPage() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        appointmentsApi
            .getUpcoming(4)
            .then(({ data }) => setAppointments(data))
            .catch(console.error)
            .finally(() => setIsLoading(false));
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const bookingUrl = `${window.location.origin}/book/${user?.username}`;

    const copyLink = () => {
        navigator.clipboard.writeText(bookingUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="h-screen flex flex-col overflow-hidden">
            {/* Header */}
            <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 backdrop-blur-xl flex-shrink-0">
                <div className="container mx-auto px-4 py-3">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--neon-mint)] to-[var(--neon-blue)] flex items-center justify-center">
                                <svg className="w-5 h-5 text-[var(--bg-void)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                            </div>
                            <span className="text-base font-semibold text-[var(--text-primary)]">Schedulify</span>
                        </div>

                        <div className="flex items-center gap-2">
                            <Link to="/dashboard/availability" className="btn btn-ghost py-2 text-sm">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Availability
                            </Link>
                            <button onClick={handleLogout} className="btn btn-ghost py-2 text-sm text-[var(--neon-coral)]">
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <main className="flex-1 overflow-auto">
                <div className="container mx-auto px-4 py-5 max-w-4xl">
                    {/* Welcome + Link Row */}
                    <div className="flex flex-col lg:flex-row lg:items-center gap-4 mb-5 fade-in-up">
                        <div className="flex-1">
                            <h1 className="heading-display text-2xl">
                                Welcome, <span className="text-gradient">{user?.full_name?.split(' ')[0]}</span>
                            </h1>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                            <input
                                type="text"
                                readOnly
                                value={bookingUrl}
                                className="input py-2 text-sm bg-[var(--bg-void)] w-64 cursor-text"
                            />
                            <button onClick={copyLink} className="btn btn-primary py-2 text-sm">
                                {copied ? '✓ Copied' : 'Copy'}
                            </button>
                        </div>
                    </div>

                    {/* Stats + Appointments Grid */}
                    <div className="grid lg:grid-cols-3 gap-4">
                        {/* Stats Column */}
                        <div className="space-y-3">
                            <div className="premium-card p-4 text-center">
                                <p className="text-2xl font-bold text-gradient">{appointments.length}</p>
                                <p className="text-xs text-[var(--text-muted)]">Upcoming</p>
                            </div>
                            <div className="premium-card p-4 text-center">
                                <p className="text-2xl font-bold text-[var(--neon-mint)]">0</p>
                                <p className="text-xs text-[var(--text-muted)]">Completed</p>
                            </div>
                            <div className="premium-card p-4 text-center">
                                <p className="text-2xl font-bold text-[var(--text-muted)]">0</p>
                                <p className="text-xs text-[var(--text-muted)]">Canceled</p>
                            </div>
                        </div>

                        {/* Appointments Column */}
                        <div className="lg:col-span-2 glass-card p-4">
                            <h2 className="font-semibold text-sm text-[var(--text-primary)] mb-3">Upcoming Appointments</h2>

                            {isLoading ? (
                                <div className="flex justify-center py-8">
                                    <div className="spinner" />
                                </div>
                            ) : appointments.length === 0 ? (
                                <div className="text-center py-8">
                                    <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-[var(--bg-elevated)] flex items-center justify-center">
                                        <svg className="w-6 h-6 text-[var(--text-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                    </div>
                                    <p className="text-sm text-[var(--text-secondary)]">No upcoming appointments</p>
                                    <p className="text-xs text-[var(--text-muted)] mt-1">Share your booking link!</p>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {appointments.map((appt) => {
                                        const startDate = new Date(appt.start_time);
                                        return (
                                            <div
                                                key={appt.id}
                                                className="flex items-center gap-3 p-3 bg-[var(--bg-elevated)] rounded-lg hover:bg-[var(--bg-hover)] transition-all"
                                            >
                                                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[var(--neon-mint)]/20 to-[var(--neon-blue)]/20 flex items-center justify-center border border-[var(--border-subtle)]">
                                                    <span className="text-sm font-bold text-[var(--neon-mint)]">
                                                        {format(startDate, 'd')}
                                                    </span>
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-medium text-sm text-[var(--text-primary)] truncate">{appt.client_name}</p>
                                                    <p className="text-xs text-[var(--text-muted)] truncate">{appt.client_email}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-sm font-medium text-[var(--text-primary)]">{format(startDate, 'h:mm a')}</p>
                                                    <p className="text-xs text-[var(--text-muted)]">{format(startDate, 'MMM')}</p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
