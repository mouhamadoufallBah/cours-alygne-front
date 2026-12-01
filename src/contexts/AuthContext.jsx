import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    const storedSession = sessionStorage.getItem("session");
    return storedSession ? JSON.parse(storedSession) : null;
  });

  function saveSession(data) {
    sessionStorage.setItem("session", JSON.stringify(data));
    setSession(data);
  }

  function updateTokens(accessToken, refreshToken) {
    if (!session) return;
    const updatedSession = {
      ...session,
      access_token: accessToken,
      refresh_token: refreshToken,
    };
    sessionStorage.setItem("session", JSON.stringify(updatedSession));
    setSession(updatedSession);
  }

  function clearSession() {
    sessionStorage.removeItem("session");
    setSession(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user: session?.user ?? null,
        accessToken: session?.access_token ?? null,
        refreshToken: session?.refresh_token ?? null,
        isAuthenticated: !!session?.access_token,
        saveSession,
        updateTokens, // 👈 On l'expose
        clearSession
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