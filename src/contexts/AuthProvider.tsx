import { useEffect, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { auth, googleProvider } from "../lib/firebase";
import { AuthContext } from "./authContext";

const DEMO_KEY = "graphup-demo";

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [isCheckingUser, setIsCheckingUser] = useState(true);
  const [isDemo, setIsDemo] = useState(() => sessionStorage.getItem(DEMO_KEY) === "true");

  useEffect(() => {
    return onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsCheckingUser(false);
    });
  }, []);

  function stopDemo() {
    sessionStorage.removeItem(DEMO_KEY);
    setIsDemo(false);
  }

  async function signInWithEmail(email: string, password: string) {
    await signInWithEmailAndPassword(auth, email, password);
    stopDemo();
  }

  async function signInWithGoogle() {
    await signInWithPopup(auth, googleProvider);
    stopDemo();
  }

  function enterDemo() {
    queryClient.clear();
    sessionStorage.setItem(DEMO_KEY, "true");
    setIsDemo(true);
  }

  async function logout() {
    stopDemo();
    await signOut(auth);
    queryClient.clear();
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isDemo,
        isAuthenticated: isDemo || user !== null,
        isLoading: isCheckingUser && !isDemo,
        signInWithEmail,
        signInWithGoogle,
        enterDemo,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}