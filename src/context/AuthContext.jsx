import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../firebase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Guard: if Firebase never initialized (bad/missing .env) don't hang
    // forever on a spinner and don't crash — just show "logged out".
    if (!auth) {
      setLoading(false);
      return;
    }

    let unsubscribe = () => {};
    try {
      unsubscribe = onAuthStateChanged(
        auth,
        (firebaseUser) => {
          setUser(firebaseUser);
          setLoading(false);
        },
        () => {
          setUser(null);
          setLoading(false);
        }
      );
    } catch (e) {
      console.warn("Auth listener failed:", e?.message);
      setLoading(false);
    }

    return unsubscribe;
  }, []);

  const logout = async () => {
    try {
      if (auth) await signOut(auth);
    } catch (e) {
      console.warn("Logout failed:", e?.message);
    }
  };

  const value = { user, loading, logout, authReady: Boolean(auth) };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an <AuthProvider>");
  }
  return ctx;
}
