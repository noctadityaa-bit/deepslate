import { apiRequest } from './client';
import type {
  AuthTokenResponse,
  LoginRequest,
  RegisterRequest,
  UserResponse,
} from '../types/contracts';

export async function registerUser(
  payload: RegisterRequest,
): Promise<AuthTokenResponse> {
  const res = await apiRequest<AuthTokenResponse>('/auth/register', {
    method: 'POST',
    body: payload,
    auth: false,
  });
  return res.data;
}

export async function loginUser(
  payload: LoginRequest,
): Promise<AuthTokenResponse> {
  const res = await apiRequest<AuthTokenResponse>('/auth/login', {
    method: 'POST',
    body: payload,
    auth: false,
  });
  return res.data;
}

export async function fetchCurrentUser(): Promise<UserResponse> {
  const res = await apiRequest<UserResponse>('/auth/me', {
    method: 'GET',
    auth: true,
  });
  return res.data;
}
