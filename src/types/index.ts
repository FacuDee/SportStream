import { Request } from 'express';

// Interfaz para extender Request con usuario autenticado
export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: 'user' | 'admin';
  };
}

// Tipos para eventos deportivos
export interface IEvent {
  _id?: string;
  title: string;
  description: string;
  category: 'futbol' | 'basquet' | 'tenis' | 'otro';
  teams: {
    home: string;
    away: string;
  };
  startDate: Date;
  endDate: Date;
  isLive: boolean;
  streamUrl?: string;
  thumbnail?: string;
  createdBy: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// Tipos para usuarios
export interface IUser {
  _id?: string;
  email: string;
  password: string;
  name: string;
  role: 'user' | 'admin';
  isActive: boolean;
  avatar?: string;
  preferences?: {
    favoriteTeams: string[];
    favoriteCategories: string[];
  };
  createdAt?: Date;
  updatedAt?: Date;
}

// Respuesta estándar de la API
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

// Configuración de paginación
export interface PaginationOptions {
  page: number;
  limit: number;
  sort?: string;
  order?: 'asc' | 'desc';
}

// Respuesta con paginación
export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}
