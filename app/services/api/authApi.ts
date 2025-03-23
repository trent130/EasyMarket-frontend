import { apiClient } from '../api-client';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData extends LoginCredentials {
  name: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'user' | 'moderator' | 'admin';
  token: string;
  image?: string;
}

export interface SecurityQuestion {
  question: string;
  answer: string;
}

export interface Session {
  id: string;
  device: string;
  ip_address: string;
  last_active: string;
  is_current: boolean;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export const authApi = {
  async login(credentials: LoginCredentials): Promise<User> {
    const response = await apiClient.post<AuthResponse>('/auth/login', credentials);
    return {
      ...response.data.user,
      token: response.data.token,
    };
  },

  async register(data: RegisterData): Promise<User> {
    const response = await apiClient.post<AuthResponse>('/auth/register', data);
    return {
      ...response.data.user,
      token: response.data.token,
    };
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  },

  async me(): Promise<User> {
    const response = await apiClient.get<User>('/auth/me');
    return response.data;
  },

  async checkSecurityQuestions(): Promise<{ hasSecurityQuestions: boolean }> {
    const response = await apiClient.get('/auth/security-questions');
    return response.data;
  },

  async setSecurityQuestions(questions: SecurityQuestion[]): Promise<void> {
    await apiClient.post('/auth/security-questions', { securityQuestions: questions });
  },

  async verifySecurityQuestions(answers: SecurityQuestion[]): Promise<boolean> {
    const response = await apiClient.post('/auth/security-questions/verify', { answers });
    return response.data.verified;
  },

  async getSessions(): Promise<Session[]> {
    const response = await apiClient.get('/auth/sessions');
    return response.data;
  },

  async terminateSession(sessionId: string): Promise<void> {
    await apiClient.delete(`/auth/sessions/${sessionId}`);
  },

  async terminateAllSessions(): Promise<void> {
    await apiClient.delete('/auth/sessions');
  },

  async changePassword(oldPassword: string, newPassword: string): Promise<void> {
    await apiClient.post('/auth/change-password', {
      old_password: oldPassword,
      new_password: newPassword,
    });
  },

  async requestPasswordReset(email: string): Promise<void> {
    await apiClient.post('/auth/password/reset', { email });
  },

  async resetPassword(token: string, newPassword: string): Promise<void> {
    await apiClient.post('/auth/password/reset/confirm', {
      token,
      new_password: newPassword,
    });
  },
}; 