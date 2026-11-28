import React from "react";
import { createContext, useEffect, useState } from "react";
import { request, post } from "../services/api.js";
export const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null),
    [loading, setLoading] = useState(true);
  useEffect(() => {
    async function restore() {
      try {
        if (localStorage.getItem("dm_token"))
          setUser((await request("/auth/me")).user);
      } catch {
        localStorage.removeItem("dm_token");
      } finally {
        setLoading(false);
      }
    }
    restore();
  }, []);
  async function login(identity, password) {
    const data = await request("/auth/login", post({ identity, password }));
    localStorage.setItem("dm_token", data.token);
    setUser(data.user);
    return data.user;
  }
  async function register(username, email, password) {
    const data = await request(
      "/auth/register",
      post({ username, email, password }),
    );
    localStorage.setItem("dm_token", data.token);
    setUser(data.user);
    return data.user;
  }
  async function logout() {
    try {
      await request("/auth/logout", { method: "POST" });
    } catch {}
    localStorage.removeItem("dm_token");
    setUser(null);
  }
  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
