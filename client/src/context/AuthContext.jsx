import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/client";

const AuthContext = createContext(null);

function readStoredAuth() {
  try {
    const token = localStorage.getItem("vtc_token");
    const rawUser = localStorage.getItem("vtc_user");
    if (!token || !rawUser) return { token: null, user: null };
    return { token, user: JSON.parse(rawUser) };
  } catch {
    return { token: null, user: null };
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readStoredAuth);

  useEffect(() => {
    if (auth.token && auth.user) {
      localStorage.setItem("vtc_token", auth.token);
      localStorage.setItem("vtc_user", JSON.stringify(auth.user));
    } else {
      localStorage.removeItem("vtc_token");
      localStorage.removeItem("vtc_user");
    }
  }, [auth]);

  async function loginStudent(identifier, password) {
    const { data } = await api.post("/auth/student-login", { identifier, password });
    setAuth({ token: data.token, user: data.user });
    return data;
  }

  async function loginAdmin(username, password) {
    const { data } = await api.post("/auth/admin-login", { username, password });
    setAuth({ token: data.token, user: data.user });
    return data;
  }

  function logout() {
    setAuth({ token: null, user: null });
  }

  return (
    <AuthContext.Provider
      value={{
        token: auth.token,
        user: auth.user,
        isAuthenticated: Boolean(auth.token && auth.user),
        isStudent: auth.user?.role === "student",
        isAdmin: auth.user?.role === "admin",
        loginStudent,
        loginAdmin,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
