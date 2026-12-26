import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  ACCESS_TOKEN_KEY,
  ApiSuccessResponse,
  apiClient,
  USER_STORAGE_KEY
} from '../lib/apiClient';
import type { UserProfile } from '../types/qlcv';

interface AuthContextValue {
  user: UserProfile | null;
  token: string | null;
  loading: boolean;
  isManagerOrAdmin: boolean;
  isAdmin: boolean;
  login: (email: string, matKhau: string) => Promise<void>;
  register: (payload: {
    ho_ten: string;
    email: string;
    mat_khau: string;
    so_dien_thoai?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(ACCESS_TOKEN_KEY)
  );
  const [user, setUser] = useState<UserProfile | null>(() => {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UserProfile;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState<boolean>(Boolean(token));

  const refreshProfile = useCallback(async () => {
    const storedToken = localStorage.getItem(ACCESS_TOKEN_KEY);
    if (!storedToken) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await apiClient.get<ApiSuccessResponse<UserProfile>>('/auth/me');
      setUser(res.data.data);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(res.data.data));
    } catch {
      localStorage.removeItem(ACCESS_TOKEN_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      void refreshProfile();
    } else {
      setLoading(false);
    }
  }, [token, refreshProfile]);

  const login = async (email: string, matKhau: string) => {
    const res = await apiClient.post<
      ApiSuccessResponse<{ accessToken: string; user: UserProfile }>
    >('/auth/login', { email, mat_khau: matKhau });
    const { accessToken, user: loggedUser } = res.data.data;
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(loggedUser));
    setToken(accessToken);
    setUser(loggedUser);
  };

  const register = async (payload: {
    ho_ten: string;
    email: string;
    mat_khau: string;
    so_dien_thoai?: string;
  }) => {
    await apiClient.post('/auth/register', payload);
  };

  const logout = async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch {
      // ignore network error during logout
    }
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    setToken(null);
    setUser(null);
  };

  const isAdmin = user?.vai_tro_he_thong === 'ADMIN';
  const isManagerOrAdmin =
    user?.vai_tro_he_thong === 'ADMIN' ||
    user?.vai_tro_he_thong === 'GIAM_DOC' ||
    user?.vai_tro_he_thong === 'TRUONG_PHONG';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isManagerOrAdmin,
        isAdmin,
        login,
        register,
        logout,
        refreshProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
