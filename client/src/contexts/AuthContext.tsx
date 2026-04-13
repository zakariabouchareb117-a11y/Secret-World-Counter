import { createContext, useContext, useState } from "react";

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  isAdmin: boolean;
  bio?: string;
  avatarUrl?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  login: (user: AuthUser) => void;
  logout: () => void;
  updateUser: (user: AuthUser) => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  login: () => {},
  logout: () => {},
  updateUser: () => {},
  isAuthenticated: false,
});

function loadUser(): AuthUser | null {
  try {
    const s = localStorage.getItem("authUser");
    return s ? JSON.parse(s) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(loadUser);

  const login = (u: AuthUser) => {
    setUser(u);
    localStorage.setItem("authUser", JSON.stringify(u));
    localStorage.setItem("isAuthenticated", "true");
    localStorage.setItem("displayName", u.username);
  };

  const updateUser = (u: AuthUser) => {
    setUser(u);
    localStorage.setItem("authUser", JSON.stringify(u));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("authUser");
    localStorage.removeItem("isAuthenticated");
    localStorage.removeItem("displayName");
    window.location.href = "/";
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUser, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
