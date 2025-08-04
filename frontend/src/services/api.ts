import axios from 'axios';
import { ApiResponse, PaginatedResponse, User, Event } from '../types';

// Configurar la instancia de axios
const api = axios.create({
  baseURL: (process.env.REACT_APP_API_URL || 'http://localhost:3002') + '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar el token de autenticación
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor para manejar respuestas
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Servicios de autenticación
export const authService = {
  register: async (name: string, email: string, password: string): Promise<ApiResponse<{ user: User; token: string }>> => {
    const response = await api.post('/auth/register', { name, email, password });
    return response.data;
  },

  login: async (email: string, password: string): Promise<ApiResponse<{ user: User; token: string }>> => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  getProfile: async (): Promise<ApiResponse<{ user: User }>> => {
    const response = await api.get('/auth/profile');
    return response.data;
  },

  updateProfile: async (data: Partial<User>): Promise<ApiResponse<{ user: User }>> => {
    const response = await api.put('/auth/profile', data);
    return response.data;
  },
};

// Servicios de eventos
export const eventService = {
  getEvents: async (params?: {
    page?: number;
    limit?: number;
    category?: string;
    isLive?: boolean;
  }): Promise<PaginatedResponse<Event[]>> => {
    const response = await api.get('/events', { params });
    return response.data;
  },

  getEventById: async (id: string): Promise<ApiResponse<{ event: Event }>> => {
    const response = await api.get(`/events/${id}`);
    return response.data;
  },

  getLiveEvents: async (): Promise<ApiResponse<{ events: Event[] }>> => {
    const response = await api.get('/events/live');
    return response.data;
  },

  createEvent: async (eventData: Partial<Event>): Promise<ApiResponse<{ event: Event }>> => {
    const response = await api.post('/events', eventData);
    return response.data;
  },

  updateEvent: async (id: string, eventData: Partial<Event>): Promise<ApiResponse<{ event: Event }>> => {
    const response = await api.put(`/events/${id}`, eventData);
    return response.data;
  },

  deleteEvent: async (id: string): Promise<ApiResponse> => {
    const response = await api.delete(`/events/${id}`);
    return response.data;
  },

  startStream: async (id: string, streamUrl: string): Promise<ApiResponse<{ event: Event }>> => {
    const response = await api.post(`/events/${id}/start-stream`, { streamUrl });
    return response.data;
  },

  stopStream: async (id: string): Promise<ApiResponse<{ event: Event }>> => {
    const response = await api.post(`/events/${id}/stop-stream`);
    return response.data;
  },
};

// Servicio para verificar la salud del servidor
export const healthService = {
  check: async (): Promise<ApiResponse> => {
    const response = await api.get('/health');
    return response.data;
  },
};

export default api;
