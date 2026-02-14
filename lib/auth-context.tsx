"use client";

import { createContext, useContext, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { UserRole } from "@/types";
import { useQuery } from "@tanstack/react-query";
import { profileApi } from "@/lib/api";

interface AuthContextType {
  user: any | null;
  isLoading: boolean;
  isAdmin: boolean;
  isOperator: boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const isAuthenticated = status === "authenticated";

  // Sync session token to localStorage for axios interceptor
  useEffect(() => {
    if (session?.accessToken) {
      localStorage.setItem("cats_token", session.accessToken as string);
    } else if (status === "unauthenticated") {
      localStorage.removeItem("cats_token");
    }
  }, [session, status]);

  const { data: profile, isLoading: isProfileLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: profileApi.get,
    enabled: isAuthenticated && !!session?.accessToken, // Ensure token exists
    retry: false,
  });

  const isLoading = status === "loading" || (isAuthenticated && isProfileLoading);

  // Use profile from API if available, otherwise fallback to session user (which might be incomplete)
  // Ideally, we want the API profile because it has the role.
  const user = profile || session?.user;

  // Determine roles based on profile data
  const userRole = profile?.role;
  const isAdmin = userRole === UserRole.Admin;
  const isOperator = userRole === UserRole.Operator;

  const logout = () => {
    localStorage.removeItem("cats_token");
    signOut({ callbackUrl: "/login" });
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, isAdmin, isOperator, logout }}>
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
