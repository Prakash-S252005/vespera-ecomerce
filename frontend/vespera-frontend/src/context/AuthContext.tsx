import { useCallback, useState } from 'react';
import type { ReactNode } from 'react';
import { useToast } from '../hooks/useToast';
import {
  fetchUserById,
  getApiErrorMessage,
  loginUser,
  registerUser,
  updateUser,
} from '../services/api';
import type { LoginPayload, RegisterPayload, UpdateUserPayload, UserResponse } from '../types';
import { AuthContext } from './authContextDef';

const USER_STORAGE_KEY = 'vespera_user_v1';

function readStoredUser(): UserResponse | null {
  try {
    const raw = window.localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserResponse;
    return parsed && parsed.userId ? parsed : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { showToast } = useToast();
  const [user, setUser] = useState<UserResponse | null>(() => readStoredUser());
  const [isAuthLoading, setIsAuthLoading] = useState(false);

  const persistUser = useCallback((nextUser: UserResponse | null) => {
    setUser(nextUser);
    try {
      if (nextUser) {
        window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
      } else {
        window.localStorage.removeItem(USER_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const login = useCallback(
    async (payload: LoginPayload): Promise<UserResponse> => {
      setIsAuthLoading(true);
      try {
        const loggedIn = await loginUser(payload);
        persistUser(loggedIn);
        showToast(`Welcome back, ${loggedIn.fullName}.`, 'success');
        return loggedIn;
      } catch (error) {
        const msg = getApiErrorMessage(error, 'Invalid email or password.');
        showToast(msg, 'error');
        throw error;
      } finally {
        setIsAuthLoading(false);
      }
    },
    [persistUser, showToast]
  );

  const register = useCallback(
    async (payload: RegisterPayload): Promise<UserResponse> => {
      setIsAuthLoading(true);
      try {
        const created = await registerUser(payload);
        persistUser(created);
        showToast(`Account created for ${created.fullName}.`, 'success');
        return created;
      } catch (error) {
        const msg = getApiErrorMessage(error, 'Registration failed.');
        showToast(msg, 'error');
        throw error;
      } finally {
        setIsAuthLoading(false);
      }
    },
    [persistUser, showToast]
  );

  const logout = useCallback(() => {
    persistUser(null);
    showToast('You have been signed out.', 'info');
  }, [persistUser, showToast]);

  const updateProfile = useCallback(
    async (payload: UpdateUserPayload): Promise<UserResponse> => {
      if (!user) throw new Error('No user signed in.');
      setIsAuthLoading(true);
      try {
        const updated = await updateUser(user.userId, payload);
        const merged: UserResponse = { ...updated, token: updated.token ?? user.token };
        persistUser(merged);
        showToast('Profile details updated.', 'success');
        return merged;
      } catch (error) {
        const msg = getApiErrorMessage(error, 'Could not update profile.');
        showToast(msg, 'error');
        throw error;
      } finally {
        setIsAuthLoading(false);
      }
    },
    [user, persistUser, showToast]
  );

  const refreshProfile = useCallback(async () => {
    if (!user) return;
    try {
      const fresh = await fetchUserById(user.userId);
      persistUser({ ...fresh, token: fresh.token ?? user.token });
    } catch {
      // ignore background refresh error
    }
  }, [user, persistUser]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'ADMIN',
        isAuthLoading,
        login,
        register,
        logout,
        updateProfile,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
