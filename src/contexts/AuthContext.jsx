import { createContext, useContext, useState, useCallback } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    const storedSession = sessionStorage.getItem("session");
    return storedSession ? JSON.parse(storedSession) : null;
  });

  const saveSession = useCallback((data) => {
    sessionStorage.setItem("session", JSON.stringify(data));
    setSession(data);
  }, []);

  const syncSession = useCallback((updatedSession) => {
    if (updatedSession) {
      sessionStorage.setItem("session", JSON.stringify(updatedSession));
      setSession(updatedSession);
    } else {
      sessionStorage.removeItem("session");
      setSession(null);
    }
  }, []);

  const updateTokens = useCallback((accessToken, refreshToken) => {
    setSession((prev) => {
      if (!prev) return null;
      const updatedSession = {
        ...prev,
        access_token: accessToken,
        refresh_token: refreshToken,
      };
      sessionStorage.setItem("session", JSON.stringify(updatedSession));
      return updatedSession;
    });
  }, []);

  const clearSession = useCallback(() => {
    sessionStorage.removeItem("session");
    setSession(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        accessToken: session?.access_token ?? null,
        refreshToken: session?.refresh_token ?? null,
        isAuthenticated: !!session?.access_token,
        saveSession,
        syncSession,
        updateTokens,
        clearSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}