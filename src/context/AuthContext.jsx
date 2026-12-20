import React, { createContext, useContext, useState, useEffect } from 'react';
import AuthService from '../features/auth/services/auth.service';

const AuthContext = createContext();

function normalizeUser(user) {
  if (!user || typeof user !== "object") return null;

  const permissions = Array.isArray(user.permissions)
    ? user.permissions
    : user.role?.permissions ?? [];

  return {
    ...user,
    permissions: permissions
      .map((permission) => (typeof permission === "string" ? permission : permission?.slug))
      .filter(Boolean),
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    try {
      const userData = await AuthService.getUser();
      const normalizedUser = normalizeUser(userData?.data ?? userData?.user ?? userData);
      setUser(normalizedUser ?? null);
      return normalizedUser ?? null;
    } catch (error) {
      setUser(null);
      return null;
    }
  };

  useEffect(() => {
    const publicPaths = ["/", "/login", "/register"];
    const currentPath = window.location.pathname;

    if (publicPaths.includes(currentPath)) {
      setLoading(false);
      return;
    }

    const checkAuthStatus = async () => {
      setLoading(true);
      try {
        await refreshUser();
      } finally {
        setLoading(false);
      }
    };

    checkAuthStatus();
  }, []);

  const loginContext = async (formData) => {
    try {
      await AuthService.login(formData);
      const userData = await refreshUser();
      return { success: Boolean(userData), user: userData };
    } catch (error) {
      setUser(null);
      throw error;
    }
  };

  const logoutContext = async () => {
    try {
      await AuthService.logout();
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        refreshUser,
        loginContext,
        logoutContext,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuthContext = () => useContext(AuthContext);

export default AuthContext;