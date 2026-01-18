import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { authApi } from '../services/api';

export function RegisterPage() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        full_name: '',
        phone: '',
    });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            await authApi.register(formData);
            const { data } = await authApi.login(formData.email, formData.password);
            await login(data.access_token);
            navigate('/dashboard');
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Registration failed');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="h-screen flex items-center justify-center p-4 relative overflow-hidden">
            {/* Background Effects */}
            <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-[var(--neon-blue)] opacity-[0.03] rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-[250px] h-[250px] bg-[var(--neon-mint)] opacity-[0.03] rounded-full blur-3xl pointer-events-none" />

            <div className="w-full max-w-sm relative z-10">
                {/* Logo */}
                <div className="text-center mb-5 fade-in-up">
                    <Link to="/" className="inline-flex items-center gap-2">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--neon-mint)] to-[var(--neon-blue)] flex items-center justify-center">
                            <svg className="w-6 h-6 text-[var(--bg-void)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <span className="text-lg font-semibold text-[var(--text-primary)]">Schedulify</span>
                    </Link>
                </div>

                <div className="glass-card p-5 fade-in-up stagger-1">
                    <h1 className="heading-display text-2xl text-center mb-1">Create account</h1>
                    <p className="text-[var(--text-secondary)] text-center text-xs mb-4">
                        Start accepting bookings in minutes
                    </p>

                    {error && (
                        <div className="bg-[var(--neon-coral)]/10 border border-[var(--neon-coral)]/30 text-[var(--neon-coral)] rounded-lg p-2.5 mb-3 text-xs flex items-center gap-2">
                            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="label text-xs">Full Name</label>
                                <input
                                    type="text"
                                    required
                                    className="input py-2 text-sm"
                                    placeholder="John Smith"
                                    value={formData.full_name}
                                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="label text-xs">Username</label>
                                <input
                                    type="text"
                                    required
                                    className="input py-2 text-sm"
                                    placeholder="johnsmith"
                                    pattern="[a-zA-Z0-9_-]+"
                                    value={formData.username}
                                    onChange={(e) => setFormData({ ...formData, username: e.target.value.toLowerCase() })}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="label text-xs">Email</label>
                                <input
                                    type="email"
                                    required
                                    className="input py-2 text-sm"
                                    placeholder="you@example.com"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="label text-xs">Phone</label>
                                <input
                                    type="tel"
                                    className="input py-2 text-sm"
                                    placeholder="+91 9876543210"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="label text-xs">Password (min 8 chars)</label>
                            <input
                                type="password"
                                required
                                minLength={8}
                                className="input py-2 text-sm"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="btn btn-primary w-full py-2.5"
                        >
                            {isLoading ? (
                                <span className="flex items-center gap-2">
                                    <div className="spinner !w-4 !h-4" />
                                    Creating...
                                </span>
                            ) : (
                                'Create account'
                            )}
                        </button>
                    </form>

                    <p className="text-center text-[var(--text-secondary)] text-xs mt-4">
                        Already have an account?{' '}
                        <Link to="/login" className="text-[var(--neon-mint)] hover:underline font-medium">
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
