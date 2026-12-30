import { createContext } from 'react';
import type { LoginPayload, RegisterPayload, UpdateUserPayload, UserResponse } from '../types';

export interface AuthContextValue {
  user: UserResponse | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isAuthLoading: boolean;
  login: (payload: LoginPayload) => Promise<UserResponse>;
  register: (payload: RegisterPayload) => Promise<UserResponse>;
  logout: () => void;
  updateProfile: (payload: UpdateUserPayload) => Promise<UserResponse>;
  refreshProfile: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);
