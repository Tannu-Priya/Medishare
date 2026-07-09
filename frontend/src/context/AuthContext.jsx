import React, { createContext, useState, useEffect } from "react";
import API from "../services/api";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkLoggedIn = async () => {
      const token = localStorage.getItem("token");
      if (token) {
        try {
          const res = await API.get("/auth/profile");
          if (res.data.success) {
            setUser({ ...res.data.data, token });
          } else {
            localStorage.removeItem("token");
          }
        } catch (error) {
          console.error("Auth check error:", error);
          localStorage.removeItem("token");
        }
      }
      setLoading(false);
    };
    checkLoggedIn();
  }, []);

  const loginUser = async (email, password) => {
    try {
      const res = await API.post("/auth/login", { email, password });
      if (res.data.success) {
        localStorage.setItem("token", res.data.data.token);
        setUser(res.data.data);
        return { success: true };
      }
      return { success: false, message: res.data.message };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Login failed",
      };
    }
  };

  const registerUser = async (userData) => {
    try {
      const res = await API.post("/auth/register", userData);
      if (res.data.success) {
        localStorage.setItem("token", res.data.data.token);
        setUser(res.data.data);
        return { success: true };
      }
      return { success: false, message: res.data.message };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Registration failed",
      };
    }
  };

  const logoutUser = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login: loginUser,
        register: registerUser,
        logout: logoutUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
