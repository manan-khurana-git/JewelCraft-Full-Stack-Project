
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../services/api.js";

const AuthContext = createContext();

const getSavedUser = () => {
  try {
    const savedUser = localStorage.getItem("jewelcraft-user");

    return savedUser ? JSON.parse(savedUser) : null;
  } catch (error) {
    console.error("Unable to load saved user:", error);
    return null;
  }
};

const getSavedToken = () => {
  return localStorage.getItem("jewelcraft-token") || null;
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getSavedUser);
  const [token, setToken] = useState(getSavedToken);
  const [loading, setLoading] = useState(false);

  // Configure API authorization when the app loads
  useEffect(() => {
    if (token) {
      api.defaults.headers.common.Authorization = `Bearer ${token}`;
    } else {
      delete api.defaults.headers.common.Authorization;
    }
  }, [token]);

  // Save authenticated user
  const saveAuthData = (responseData) => {
    const receivedToken = responseData.token;
    const receivedUser = responseData.user;

    if (!receivedToken || !receivedUser) {
      throw new Error("Invalid authentication response.");
    }

    localStorage.setItem("jewelcraft-token", receivedToken);

    localStorage.setItem(
      "jewelcraft-user",
      JSON.stringify(receivedUser)
    );

    api.defaults.headers.common.Authorization =
      `Bearer ${receivedToken}`;

    setToken(receivedToken);
    setUser(receivedUser);
  };

  // Update user information in React state and localStorage
  const saveUpdatedUser = (updatedUser) => {
    if (!updatedUser) {
      throw new Error("Updated user information is missing.");
    }

    localStorage.setItem(
      "jewelcraft-user",
      JSON.stringify(updatedUser)
    );

    setUser(updatedUser);
  };

  // Register new customer
  const register = async (userData) => {
    setLoading(true);

    try {
      const response = await api.post(
        "/auth/register",
        userData
      );

      saveAuthData(response.data);

      return response.data;
    } finally {
      setLoading(false);
    }
  };

  // Login existing customer
  const login = async (credentials) => {
    setLoading(true);

    try {
      const response = await api.post(
        "/auth/login",
        credentials
      );

      saveAuthData(response.data);

      return response.data;
    } finally {
      setLoading(false);
    }
  };

  // Fetch latest customer profile from MongoDB
  const fetchProfile = async () => {
    const response = await api.get("/auth/profile");

    saveUpdatedUser(response.data.user);

    return response.data;
  };

  // Update customer profile
  const updateProfile = async (profileData) => {
    setLoading(true);

    try {
      const response = await api.put(
        "/auth/profile",
        profileData
      );

      saveUpdatedUser(response.data.user);

      return response.data;
    } finally {
      setLoading(false);
    }
  };

  // Change customer password
  const changePassword = async (passwordData) => {
    setLoading(true);

    try {
      const response = await api.put(
        "/auth/change-password",
        passwordData
      );

      return response.data;
    } finally {
      setLoading(false);
    }
  };

  // Logout customer
  const logout = () => {
    localStorage.removeItem("jewelcraft-token");
    localStorage.removeItem("jewelcraft-user");

    delete api.defaults.headers.common.Authorization;

    setToken(null);
    setUser(null);
  };

  const isAuthenticated = Boolean(user && token);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,
        register,
        login,
        logout,
        fetchProfile,
        updateProfile,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Custom authentication hook
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider."
    );
  }

  return context;
}
