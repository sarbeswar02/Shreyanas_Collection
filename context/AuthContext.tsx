// app/context/AuthContext.tsx
import React, { createContext, useContext, useState, ReactNode } from "react";

type User = {
  id: string;
  name: string;
  email: string;
};

type AuthContextType = {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signup: (name: string, email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  // Mock login - replace with real API call
  const login = async (email: string, password: string) => {
    // basic validation
    if (!email || !password) return { ok: false, error: "Email and password are required." };
    // pretend async API
    await new Promise((r) => setTimeout(r, 600));
    // demo: accept any credentials
    setUser({ id: "u1", name: "Demo User", email });
    return { ok: true };
  };

  const signup = async (name: string, email: string, password: string) => {
    if (!name || !email || !password) return { ok: false, error: "All fields are required." };
    await new Promise((r) => setTimeout(r, 700));
    // demo: create user and sign in
    setUser({ id: "u2", name, email });
    return { ok: true };
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};