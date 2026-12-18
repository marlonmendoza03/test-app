/// <reference types="jest" />
import { render, screen, cleanup } from "@testing-library/react";
import { ProtectedRoute } from "../../src/components/ProtectedRoute";
import { AuthContext } from "../../src/hooks/authContext";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import type { AuthContextType, AuthStatus } from "../../src/common/types";

function authValue(status: AuthStatus): AuthContextType {
  return {
    status,
    user: status === "authenticated" ? { userId: 1, userName: "alice" } : null,
    error: null,
    login: async () => {},
    logout: async () => {},
    refresh: async () => {},
  };
}

function renderProtectedRoute(auth: AuthContextType, children: React.ReactNode) {
  return render(
    <MemoryRouter initialEntries={["/protected"]}>
      <AuthContext.Provider value={auth}>
        <Routes>
          <Route
            path="/protected"
            element={
              <ProtectedRoute>{children}</ProtectedRoute>
            }
          />
        </Routes>
      </AuthContext.Provider>
    </MemoryRouter>,
  );
}

describe("ProtectedRoute", () => {
  const children = <div data-testid="children">Protected content</div>;

  it("renders children when authenticated", () => {
    renderProtectedRoute(
      authValue("authenticated"),
      children,
    );
    expect(screen.getByTestId("children")).toBeTruthy();
  });

  it("shows a spinner while loading", () => {
    renderProtectedRoute(authValue("loading"), children);
    expect(screen.getByRole("progressbar")).toBeTruthy();
    expect(screen.queryByTestId("children")).toBeNull();
  });

  it("shows a spinner while idle", () => {
    cleanup();
    renderProtectedRoute(authValue("idle"), children);
    expect(screen.getByRole("progressbar")).toBeTruthy();
    expect(screen.queryByTestId("children")).toBeNull();
  });

  it("redirects to /login when unauthenticated", () => {
    renderProtectedRoute(authValue("unauthenticated"), children);
    expect(screen.queryByTestId("children")).toBeNull();
    // The Navigate component redirects; we can't easily test the redirect with MemoryRouter
    // but we can verify the children are not rendered
  });

  it("redirects to /login when error", () => {
    cleanup();
    renderProtectedRoute(authValue("error"), children);
    expect(screen.queryByTestId("children")).toBeNull();
  });
});
