"use client";

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import { profileApi } from "@/lib/api";
import type { UserDto } from "@/types";
import { UserRole } from "@/types";

interface AuthContextType {
  user: UserDto | null;
  isLoading: boolean;
  isAdmin: boolean;
  login: (token: string) => void;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    try {
      const token = localStorage.getItem("cats_token");
      if (!token) {
        setUser(null);
        setIsLoading(false);
        return;
      }
      const userData = await profileApi.get();
      setUser(userData);
    } catch {
      setUser(null);
      localStorage.removeItem("cats_token");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const login = useCallback(
    (token: string) => {
      localStorage.setItem("cats_token", token);
      fetchUser();
    },
    [fetchUser]
  );

  const logout = useCallback(() => {
    localStorage.removeItem("cats_token");
    setUser(null);
    window.location.href = "/login";
  }, []);

  const refreshUser = useCallback(async () => {
    await fetchUser();
  }, [fetchUser]);

  const isAdmin = user?.role === UserRole.Admin;

  return (
    <AuthContext.Provider value={{ user, isLoading, isAdmin, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
