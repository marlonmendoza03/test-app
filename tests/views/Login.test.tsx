/// <reference types="jest" />
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import "@testing-library/jest-dom";
import Login from "../../src/views/Login";
import { AuthContext } from "../../src/hooks/authContext";
import type { AuthContextType } from "../../src/common/types";

function renderLogin(authValue: AuthContextType) {
  return render(
    <AuthContext.Provider value={authValue}>
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/forms" element={<div>Forms grid</div>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe("Login", () => {
  const baseAuth: AuthContextType = {
    login: jest.fn(async () => {}),
    logout: jest.fn(async () => {}),
    refresh: jest.fn(async () => {}),
    user: null,
    status: "unauthenticated",
    error: null,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the sign-in heading and subtitle", () => {
    renderLogin(baseAuth);
    screen.getByRole("heading", { name: "Sign in" });
    screen.getByText("Use your account to continue.");
  });

  it("renders the Google OAuth button", () => {
    renderLogin(baseAuth);
    screen.getByRole("button", { name: "Sign in with Google" });
  });

  it("calls login with 'google' when the button is clicked", () => {
    renderLogin(baseAuth);
    fireEvent.click(screen.getByRole("button", { name: "Sign in with Google" }));
    expect(baseAuth.login).toHaveBeenCalledWith("google");
  });

  it("disables the OAuth button while loading", () => {
    renderLogin({ ...baseAuth, status: "loading" });
    // When loading, the button text changes to "Signing in with Google…"
    const button = screen.getByRole("button", { name: /Signing in with Google/i }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
  });

  it("shows an error alert when error is set", () => {
    renderLogin({ ...baseAuth, error: "Something went wrong" });
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toContain("Something went wrong");
  });

  it("redirects authenticated users to the Forms grid", () => {
    renderLogin({ ...baseAuth, status: "authenticated" });
    expect(screen.getByText("Forms grid")).toBeInTheDocument();
  });
});
