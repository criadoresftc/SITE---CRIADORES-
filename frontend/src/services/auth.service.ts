import { AuthenticatedUser, LoginResponse } from '@/types/domain';
import { apiRequest } from './api';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export const authService = {
  login(payload: LoginPayload): Promise<LoginResponse> {
    return apiRequest<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  me(): Promise<AuthenticatedUser> {
    return apiRequest<AuthenticatedUser>('/auth/me');
  },

  changePassword(payload: ChangePasswordPayload): Promise<void> {
    return apiRequest<void>('/auth/password', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
};
