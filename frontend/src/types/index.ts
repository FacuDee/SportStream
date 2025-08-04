export interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  avatar?: string;
  preferences?: {
    favoriteTeams: string[];
    favoriteCategories: string[];
  };
  createdAt?: string;
}

export interface Event {
  _id: string;
  title: string;
  description: string;
  category: 'futbol' | 'basquet' | 'tenis' | 'otro';
  teams: {
    home: string;
    away: string;
  };
  startDate: string;
  endDate: string;
  isLive: boolean;
  streamUrl?: string;
  thumbnail?: string;
  imageUrl?: string;
  createdBy: {
    _id: string;
    name: string;
    email: string;
  };
  viewers?: number;
  maxViewers?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T = any> extends ApiResponse<T> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
  isAuthenticated: boolean;
}

export interface SocketMessage {
  id: number;
  username: string;
  message: string;
  timestamp: string;
}

export interface ChatMessage {
  _id: string;
  user: {
    _id: string;
    name: string;
  };
  message: string;
  eventId: string;
  timestamp: string;
}

export interface ViewerCount {
  eventId: string;
  viewers: number;
}

export interface StreamStatus {
  eventId: string;
  status: string;
  streamUrl?: string;
  timestamp: string;
}
