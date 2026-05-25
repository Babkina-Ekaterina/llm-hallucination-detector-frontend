import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  clearAuthToken,
  fetchMe,
  getAuthToken,
  loginUser,
  registerUser,
  updateMe,
  deleteProfile,
} from "../api/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      const token = getAuthToken();
      if (!token) {
        if (active) setInitializing(false);
        return;
      }

      try {
        const me = await fetchMe();
        if (active) setUser(me);
      } catch {
        clearAuthToken();
        if (active) setUser(null);
      } finally {
        if (active) setInitializing(false);
      }
    }

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  const login = async ({ email, password }) => {
    setAuthError("");
    const data = await loginUser({ email, password });
    setUser(data.user);
    return data.user;
  };

  const register = async ({ email, password, name }) => {
    setAuthError("");
    const data = await registerUser({
      email,
      password,
      username: null,
      full_name: name || null,
    });
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    clearAuthToken();
    setUser(null);
  };

  const updateProfile = async (payload) => {
    const updated = await updateMe(payload);
    setUser(updated);
    return updated;
  };

  const deleteProfileAction = async (password) => {
    await deleteProfile(password);
    clearAuthToken();
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      initializing,
      authError,
      setAuthError,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      updateProfile,
      deleteProfile: deleteProfileAction,
    }),
    [user, initializing, authError]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth должен использоваться внутри AuthProvider");
  }
  return context;
}
