import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { availabilityApi } from '../services/api';

interface AvailabilityRule {
    id: number;
    day_of_week: number;
    start_time: string;
    end_time: string;
    slot_duration_min: number;
    buffer_min: number;
    min_notice_hours: number;
    max_future_days: number;
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAYS_FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function AvailabilityPage() {
    const [rules, setRules] = useState<AvailabilityRule[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [editingDay, setEditingDay] = useState<number | null>(null);
    const [formData, setFormData] = useState({
        start_time: '09:00',
        end_time: '17:00',
        slot_duration_min: 30,
    });

    useEffect(() => {
        fetchRules();
    }, []);

    const fetchRules = async () => {
        try {
            const { data } = await availabilityApi.getRules();
            setRules(data);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSaveDay = async (dayIndex: number) => {
        try {
            const existing = rules.find((r) => r.day_of_week === dayIndex);
            if (existing) {
                await availabilityApi.updateRule(existing.id, formData);
            } else {
                await availabilityApi.createRule({
                    day_of_week: dayIndex,
                    ...formData,
                    buffer_min: 0,
                    min_notice_hours: 2,
                    max_future_days: 30,
                });
            }
            await fetchRules();
            setEditingDay(null);
        } catch (error) {
            console.error(error);
        }
    };

    const handleDeleteDay = async (ruleId: number) => {
        try {
            await availabilityApi.deleteRule(ruleId);
            await fetchRules();
        } catch (error) {
            console.error(error);
        }
    };

    const startEditing = (dayIndex: number) => {
        const existing = rules.find((r) => r.day_of_week === dayIndex);
        if (existing) {
            setFormData({
                start_time: existing.start_time,
                end_time: existing.end_time,
                slot_duration_min: existing.slot_duration_min,
            });
        } else {
            setFormData({ start_time: '09:00', end_time: '17:00', slot_duration_min: 30 });
        }
        setEditingDay(dayIndex);
    };

    return (
        <div className="h-screen flex flex-col overflow-hidden">
            {/* Header */}
            <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 backdrop-blur-xl flex-shrink-0">
                <div className="container mx-auto px-4 py-3">
                    <Link to="/dashboard" className="btn btn-ghost py-2 text-sm">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        Back
                    </Link>
                </div>
            </header>

            <main className="flex-1 overflow-auto">
                <div className="container mx-auto px-4 py-5 max-w-xl">
                    <div className="mb-4 fade-in-up">
                        <h1 className="heading-display text-2xl">Availability</h1>
                        <p className="text-sm text-[var(--text-secondary)]">Set your working hours</p>
                    </div>

                    {isLoading ? (
                        <div className="flex justify-center py-12">
                            <div className="spinner" />
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {DAYS_FULL.map((day, index) => {
                                const rule = rules.find((r) => r.day_of_week === index);
                                const isEditing = editingDay === index;

                                return (
                                    <div key={day} className="premium-card p-3 fade-in-up" style={{ animationDelay: `${index * 0.03}s` }}>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-2 h-2 rounded-full ${rule ? 'bg-[var(--neon-mint)]' : 'bg-[var(--text-muted)]'}`} />
                                                <span className="font-medium text-sm text-[var(--text-primary)] w-20">{DAYS[index]}</span>
                                                {rule && !isEditing && (
                                                    <span className="text-sm text-[var(--text-secondary)]">
                                                        {rule.start_time.slice(0, 5)} - {rule.end_time.slice(0, 5)}
                                                    </span>
                                                )}
                                                {!rule && !isEditing && (
                                                    <span className="text-sm text-[var(--text-muted)]">Off</span>
                                                )}
                                            </div>
                                            {!isEditing && (
                                                <div className="flex gap-1">
                                                    <button onClick={() => startEditing(index)} className="btn btn-ghost py-1 px-2 text-xs">
                                                        {rule ? 'Edit' : 'Add'}
                                                    </button>
                                                    {rule && (
                                                        <button onClick={() => handleDeleteDay(rule.id)} className="btn btn-ghost py-1 px-2 text-xs text-[var(--neon-coral)]">
                                                            ✕
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        {isEditing && (
                                            <div className="mt-3 pt-3 border-t border-[var(--border-subtle)] flex items-end gap-3">
                                                <div className="flex-1">
                                                    <label className="label text-xs">Start</label>
                                                    <input type="time" className="input py-1.5 text-sm" value={formData.start_time} onChange={(e) => setFormData({ ...formData, start_time: e.target.value })} />
                                                </div>
                                                <div className="flex-1">
                                                    <label className="label text-xs">End</label>
                                                    <input type="time" className="input py-1.5 text-sm" value={formData.end_time} onChange={(e) => setFormData({ ...formData, end_time: e.target.value })} />
                                                </div>
                                                <div className="w-20">
                                                    <label className="label text-xs">Slot</label>
                                                    <select className="input py-1.5 text-sm" value={formData.slot_duration_min} onChange={(e) => setFormData({ ...formData, slot_duration_min: Number(e.target.value) })}>
                                                        <option value={15}>15m</option>
                                                        <option value={30}>30m</option>
                                                        <option value={60}>60m</option>
                                                    </select>
                                                </div>
                                                <button onClick={() => handleSaveDay(index)} className="btn btn-primary py-1.5 px-3 text-sm">Save</button>
                                                <button onClick={() => setEditingDay(null)} className="btn btn-ghost py-1.5 px-2 text-sm">✕</button>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
