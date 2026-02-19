import { createContext, useContext, useEffect, useState, useRef, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { User } from "@supabase/supabase-js";

interface AuthContextType {
  user: User | null;
  role: "patient" | "doctor" | null;
  loading: boolean;
  signUp: (
    email: string,
    password: string,
    fullName: string,
    role: "patient" | "doctor",
    profileData?: {
      age?: string;
      weight?: string;
      hemophiliaType?: string;
      hemophiliaSeverity?: string;
    }
  ) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<"patient" | "doctor" | null>(null);
  // loading = true until both session AND role (if user exists) are fully resolved
  const [loading, setLoading] = useState(true);
  // Track whether the initial auth setup is complete, to avoid race conditions
  const initializedRef = useRef(false);

  const fetchRole = async (userId: string): Promise<"patient" | "doctor" | null> => {
    const { data, error } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .maybeSingle();
    if (error) {
      console.error("fetchRole error:", error.message);
      return null;
    }
    return data ? (data.role as "patient" | "doctor") : null;
  };

  useEffect(() => {
    let isMounted = true;

    // Listener for ONGOING auth changes (login / logout events AFTER initial load)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!isMounted) return;

        // Skip the initial duplicate fire from onAuthStateChange — let initializeAuth handle it
        if (!initializedRef.current) return;

        const currentUser = session?.user ?? null;
        setUser(currentUser);

        if (currentUser) {
          setLoading(true);
          // Use setTimeout to avoid Supabase deadlock inside onAuthStateChange
          setTimeout(async () => {
            const resolvedRole = await fetchRole(currentUser.id);
            if (isMounted) {
              setRole(resolvedRole);
              setLoading(false);
            }
          }, 0);
        } else {
          setRole(null);
          setLoading(false);
        }
      }
    );

    // INITIAL load: resolve session + role once, then mark as initialized
    const initializeAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!isMounted) return;
        const currentUser = session?.user ?? null;
        setUser(currentUser);
        if (currentUser) {
          const resolvedRole = await fetchRole(currentUser.id);
          if (isMounted) setRole(resolvedRole);
        }
      } finally {
        if (isMounted) {
          initializedRef.current = true;
          setLoading(false);
        }
      }
    };

    initializeAuth();

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signUp = async (
    email: string,
    password: string,
    fullName: string,
    selectedRole: "patient" | "doctor",
    profileData?: {
      age?: string;
      weight?: string;
      hemophiliaType?: string;
      hemophiliaSeverity?: string;
    }
  ) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: window.location.origin,
      },
    });
    if (error) throw error;
    if (data.user) {
      // Use edge function with service role to bypass RLS —
      // client has no session when email verification is required
      const { error: fnError } = await supabase.functions.invoke("initialize-profile", {
        body: {
          userId: data.user.id,
          role: selectedRole,
          fullName,
          ...(profileData || {}),
        },
      });
      if (fnError) throw fnError;
    }
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setRole(null);
  };

  return (
    <AuthContext.Provider value={{ user, role, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
