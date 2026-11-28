import { useCallback, useEffect, useState } from 'react';
import {
  ApiClientError,
  fetchCurrentUser,
  getStoredToken,
  loginUser,
  registerUser,
  setStoredToken,
} from '../api';
import type {
  LoginRequest,
  RegisterRequest,
  UserResponse,
} from '../types/contracts';

export interface UseAuthResult {
  user: UserResponse | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;
  login: (payload: LoginRequest) => Promise<boolean>;
  register: (payload: RegisterRequest) => Promise<boolean>;
  logout: () => void;
  clearError: () => void;
}

export function useAuth(): UseAuthResult {
  const [user, setUser] = useState<UserResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(() =>
    Boolean(getStoredToken()),
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      return;
    }

    let cancelled = false;
    const restoreSession = async () => {
      try {
        const me = await fetchCurrentUser();
        if (!cancelled) {
          setUser(me);
        }
      } catch (err) {
        if (!cancelled) {
          if (err instanceof ApiClientError && err.status === 401) {
            setStoredToken(null);
            setUser(null);
          } else {
            setError(
              err instanceof ApiClientError
                ? err.message
                : 'Failed to verify session',
            );
          }
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (payload: LoginRequest): Promise<boolean> => {
    setIsSubmitting(true);
    setError(null);
    try {
      const auth = await loginUser(payload);
      setStoredToken(auth.access_token);
      setUser(auth.user);
      return true;
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : 'Login failed',
      );
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const register = useCallback(
    async (payload: RegisterRequest): Promise<boolean> => {
      setIsSubmitting(true);
      setError(null);
      try {
        const auth = await registerUser(payload);
        setStoredToken(auth.access_token);
        setUser(auth.user);
        return true;
      } catch (err) {
        setError(
          err instanceof ApiClientError ? err.message : 'Registration failed',
        );
        return false;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  const logout = useCallback(() => {
    setStoredToken(null);
    setUser(null);
    setError(null);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return {
    user,
    isAuthenticated: Boolean(user),
    isLoading,
    isSubmitting,
    error,
    login,
    register,
    logout,
    clearError,
  };
}
