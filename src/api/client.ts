export interface ApiError {
  message?: string;
}

export function createApiClient(apiBase: string) {
  let refreshInFlight: Promise<boolean> | null = null;

  function shouldRefreshOnUnauthorized(path: string): boolean {
    const endpoint = path.split("?", 1)[0] ?? path;
    return ![
      "/auth/login",
      "/auth/google/callback",
      "/auth/refresh",
      "/auth/logout",
    ].includes(endpoint);
  }

  function refreshSession(): Promise<boolean> {
    if (!refreshInFlight) {
      refreshInFlight = fetch(`${apiBase}/auth/refresh`, {
        method: "POST",
        credentials: "include",
        headers: { Accept: "application/json" },
      })
        .then((response) => response.ok)
        .catch(() => false)
        .finally(() => {
          refreshInFlight = null;
        });
    }

    return refreshInFlight;
  }

  function request(path: string, init: RequestInit): Promise<Response> {
    return fetch(`${apiBase}${path}`, {
      ...init,
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...init.headers,
      },
    });
  }

  return async function apiFetch<T>(
    path: string,
    init: RequestInit = {},
  ): Promise<T> {
    let response = await request(path, init);
    if (
      response.status === 401 &&
      shouldRefreshOnUnauthorized(path) &&
      (await refreshSession())
    ) {
      response = await request(path, init);
    }

    if (!response.ok) {
      let message = `Request failed with status ${response.status}`;
      try {
        const body = (await response.json()) as ApiError;
        if (body && typeof body.message === "string") {
          message = body.message;
        }
      } catch {
        /* body was not JSON */
      }
      const error = new Error(message);
      error.name = "ApiError";
      (error as Error & { status: number }).status = response.status;
      throw error;
    }

    const text = await response.text();
    if (response.status === 204 || text.trim() === "") {
      return undefined as T;
    }
    return JSON.parse(text) as T;
  };
}
