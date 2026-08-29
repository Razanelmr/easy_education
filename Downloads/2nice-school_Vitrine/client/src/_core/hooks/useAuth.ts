import { useCallback, useEffect, useMemo, useState } from "react";
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  signOut, 
  type User 
} from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase"; // Adaptez le chemin

type UseAuthOptions = {
  redirectOnUnauthenticated?: boolean;
  redirectPath?: string;
};

type AuthState = {
  user: User | null;
  loading: boolean;
  error: Error | null;
  isAuthenticated: boolean;
};

export function useAuth(options?: UseAuthOptions) {
  const { redirectOnUnauthenticated = false, redirectPath = "/admin" } = options ?? {};

  const [state, setState] = useState<AuthState>({
    user: null,
    loading: true,
    error: null,
    isAuthenticated: false,
  });

  // Écoute de l'état d'authentification Firebase
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (user) => {
        setState({
          user,
          loading: false,
          error: null,
          isAuthenticated: !!user,
        });
      },
      (error) => {
        setState({
          user: null,
          loading: false,
          error: error as Error,
          isAuthenticated: false,
        });
      }
    );

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = useCallback(async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      return result.user;
    } catch (error: any) {
      setState(prev => ({ ...prev, error: error as Error }));
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await signOut(auth);
    } catch (error: any) {
      setState(prev => ({ ...prev, error: error as Error }));
      throw error;
    }
  }, []);

  const refresh = useCallback(() => {
    // Firebase gère déjà l'état en temps réel via onAuthStateChanged
    // mais on peut forcer une re-vérification si besoin
    setState(prev => ({ ...prev, loading: true }));
  }, []);

  // Redirection automatique si non authentifié
  useEffect(() => {
    if (!redirectOnUnauthenticated) return;
    if (state.loading) return;
    if (state.user) return;
    if (typeof window === "undefined") return;
    if (window.location.pathname === redirectPath) return;

    window.location.href = redirectPath;
  }, [redirectOnUnauthenticated, redirectPath, state.loading, state.user]);

  return {
    ...state,
    signInWithGoogle,
    logout,
    refresh,
  };
}