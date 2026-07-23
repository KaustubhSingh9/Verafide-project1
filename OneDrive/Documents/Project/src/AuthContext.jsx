import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

/**
 * Wraps the app so any page can ask "who's logged in?" via useAuth().
 * Mirrors the localStorage pattern ProductPage.jsx already used
 * (verafide_user / verafide_token), so existing sessions keep working —
 * this just moves the state somewhere Homepage can see it too.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("verafide_user");
    return stored ? JSON.parse(stored) : null;
  });

  // Called from AuthModal's onAuthSuccess once login succeeds.
  function login(userData) {
    setUser(userData);
  }

  function logout() {
    localStorage.removeItem("verafide_token");
    localStorage.removeItem("verafide_user");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
