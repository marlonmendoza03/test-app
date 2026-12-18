import { createContext } from "react";
import type { AuthContextType } from "../common/types";

// Auth context. JWT/OAuth live on the API (test-app-api) and the session is
// an httpOnly cookie, so the client never touches tokens — it only redirects
// to the API's OAuth endpoints and reads the session via /auth/me.
export const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
);
