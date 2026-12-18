import { useContext } from "react";
import { AuthContext } from "./authContext";

/**
 * Client-side user auth hook (Context API).
 * OAuth + JWT on the API, session in an httpOnly cookie — no localStorage.
 */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an <AuthProvider>");
  }
  return ctx;
}
