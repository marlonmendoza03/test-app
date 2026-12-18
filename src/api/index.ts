import { createApiClient } from "./client";

// The API (test-app-api) runs on port 5000.
// In dev, Vite proxies /forms and /auth to http://localhost:5000 (see
// vite.config.ts), so API_BASE is same-origin by default. For prod builds,
// set VITE_API_BASE_URL to the API origin.
export const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "";

/**
 * Shared fetch wrapper for the test-app-api backend.
 * Uses the Vite development proxy by default, sends the HttpOnly cookies, and
 * retries once with a rotated session after an authorization failure.
 */
export const apiFetch = createApiClient(API_BASE);
