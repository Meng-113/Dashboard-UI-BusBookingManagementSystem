import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../api/apiClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const checkSession = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiClient.get("/users");
      const users = Array.isArray(response.data)
        ? response.data
        : Array.isArray(response.data?.data)
          ? response.data.data
          : [];
      const firstUser = users[0] || response.data?.user || response.data?.data?.user;

      setUser({
        name: firstUser?.full_name || firstUser?.name || firstUser?.username || "Admin User",
        role: firstUser?.role || "admin",
      });
    } catch (error) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(
    async (credentials) => {
      try {
        await apiClient.post("/auth/login", credentials);
      } catch (error) {
        const status = error?.response?.status;
        if (status === 404) {
          await apiClient.post("/login", credentials);
        } else {
          throw error;
        }
      }
      await checkSession();
      navigate("/admin", { replace: true });
    },
    [checkSession, navigate]
  );

  const logout = useCallback(() => {
    setUser(null);
    navigate("/admin/login", { replace: true });
  }, [navigate]);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      logout,
      checkSession,
    }),
    [user, loading, login, logout, checkSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
