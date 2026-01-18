import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Handle auth errors - just reject, don't redirect (let React Router handle it)
api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Don't auto-redirect on 401 - let the auth context handle it
        return Promise.reject(error);
    }
);

// Auth API
export const authApi = {
    register: (data: {
        username: string;
        email: string;
        password: string;
        full_name: string;
        phone?: string;
    }) => api.post('/auth/register', data),

    login: (email: string, password: string) => {
        const formData = new URLSearchParams();
        formData.append('username', email);
        formData.append('password', password);
        return api.post('/auth/login', formData, {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        });
    },
};

// Users API
export const usersApi = {
    getMe: () => api.get('/users/me'),
    updateMe: (data: any) => api.put('/users/me', data),
    getPublicProfile: (username: string) => api.get(`/users/${username}/public`),
};

// Availability API
export const availabilityApi = {
    getRules: () => api.get('/availability/rules'),
    createRule: (data: any) => api.post('/availability/rules', data),
    updateRule: (id: number, data: any) => api.put(`/availability/rules/${id}`, data),
    deleteRule: (id: number) => api.delete(`/availability/rules/${id}`),
    getSlots: (username: string, date: string) =>
        api.get(`/availability/${username}`, { params: { date } }),
};

// Appointments API
export const appointmentsApi = {
    create: (data: {
        username: string;
        start_time: string;
        client_name: string;
        client_email: string;
        client_phone?: string;
        client_notes?: string;
    }) => api.post('/appointments', data),

    list: (params?: { status?: string; from_date?: string; to_date?: string; page?: number }) =>
        api.get('/appointments', { params }),

    getUpcoming: (limit?: number) =>
        api.get('/appointments/upcoming', { params: { limit } }),

    get: (id: number) => api.get(`/appointments/${id}`),

    update: (id: number, data: any) => api.put(`/appointments/${id}`, data),

    cancel: (id: number) => api.delete(`/appointments/${id}`),
};

export default api;
