export interface User {
  userId: number;
  userName: string | null;
}

export type OAuthProviderId = "google";

export type AuthStatus =
  | "idle"
  | "loading"
  | "authenticated"
  | "unauthenticated"
  | "error";

export interface AuthContextType {
  user: User | null;
  status: AuthStatus;
  error: string | null;
  login: (provider: OAuthProviderId) => Promise<void>;
  logout: () => Promise<void>;
  /** Re-validate the httpOnly session (e.g. on app load). */
  refresh: () => Promise<void>;
}

export const OAUTH_PROVIDERS: ReadonlyArray<{ id: OAuthProviderId; label: string }> = [
  { id: "google", label: "Google" },
];

export type FormStatus = "Pending" | "Approved" | "Rejected";

export interface Form {
  formId: number;
  formName: string | null;
  status: FormStatus | string | null;
}

export interface GetFormsParams {
  page: number;
  pageSize: number;
  search?: string;
}

export interface PaginatedFormsResponse {
  items: Form[];
  total: number;
  page: number;
  pageSize: number;
}
