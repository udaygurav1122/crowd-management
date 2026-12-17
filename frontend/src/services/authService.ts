import api from './api';
import { AuthUser, LoginResponse } from '../types';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface NormalizedLoginResult {
  token: string;
  user: AuthUser;
}

export async function login(credentials: LoginCredentials): Promise<NormalizedLoginResult> {
  const response = await api.post<LoginResponse>('/auth/login', {
    email: credentials.email.trim(),
    password: credentials.password,
  });

  const data = response.data;
  const token = data.token || data.accessToken || data.jwt;
  if (!token) {
    throw new Error(data.errorMessage || 'Authentication succeeded but no JWT token was returned.');
  }

  const user: AuthUser = data.user || {
    email: credentials.email.trim(),
    name: credentials.email.trim().split('@')[0],
  };

  return { token, user };
}

export async function logout(): Promise<void> {
  // Kloudspot uses stateless JWT auth; token cleanup happens in AuthContext.
}
