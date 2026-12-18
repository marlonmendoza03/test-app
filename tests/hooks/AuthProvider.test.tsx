import { act, render, screen, waitFor } from "@testing-library/react";
import { AuthProvider } from "../../src/hooks/AuthProvider";
import { useAuth } from "../../src/hooks/useAuth";
import { apiFetch } from "../../src/api";

// Mock the API module to avoid import.meta issues
jest.mock("../../src/api", () => ({
  API_BASE: "",
  apiFetch: jest.fn(),
}));

const mockApiFetch = apiFetch as jest.MockedFunction<typeof apiFetch>;

beforeEach(() => {
  jest.clearAllMocks();
  mockApiFetch.mockReset();
});

async function renderWithProvider(ui: React.ReactNode) {
  await act(async () => {
    render(<AuthProvider>{ui}</AuthProvider>);
    await Promise.resolve();
  });
}

function Consumer() {
  const { user, status, error, login, logout, refresh } = useAuth();
  return (
    <div>
      <span data-testid="user">{user?.userName ?? "none"}</span>
      <span data-testid="status">{status}</span>
      <span data-testid="error">{error ?? "none"}</span>
      <button data-testid="login" onClick={() => void login("google")}>
        login
      </button>
      <button data-testid="logout" onClick={() => void logout()}>
        logout
      </button>
      <button data-testid="refresh" onClick={() => void refresh()}>
        refresh
      </button>
    </div>
  );
}

describe("AuthProvider", () => {
  it("loads the current user on mount", async () => {
    mockApiFetch.mockResolvedValueOnce({ userId: 1, userName: "alice" });

    await renderWithProvider(<Consumer />);
    expect(screen.getByTestId("status").textContent).toBe("authenticated");
    expect(screen.getByTestId("user").textContent).toBe("alice");
    expect(mockApiFetch).toHaveBeenCalledWith("/auth/me");
  });

  it("sets unauthenticated when /auth/me returns non-ok", async () => {
    mockApiFetch.mockRejectedValueOnce(
      Object.assign(new Error("Authentication required"), { status: 401 }),
    );

    await renderWithProvider(<Consumer />);
    expect(screen.getByTestId("status").textContent).toBe("unauthenticated");
    expect(screen.getByTestId("user").textContent).toBe("none");
  });

  it("sets loading state when login starts", async () => {
    mockApiFetch.mockResolvedValueOnce({ userId: 1, userName: "alice" });
    await renderWithProvider(<Consumer />);

    act(() => {
      screen.getByTestId("login").click();
    });

    expect(screen.getByTestId("status").textContent).toBe("loading");
  });

  it("logout calls the API and clears user", async () => {
    mockApiFetch
      .mockResolvedValueOnce({ userId: 1, userName: "alice" })
      .mockResolvedValueOnce(undefined);

    await renderWithProvider(<Consumer />);
    expect(screen.getByTestId("status").textContent).toBe("authenticated");

    await act(async () => {
      screen.getByTestId("logout").click();
      await Promise.resolve();
    });

    await waitFor(() =>
      expect(screen.getByTestId("status").textContent).toBe("unauthenticated"),
    );
    expect(screen.getByTestId("user").textContent).toBe("none");
    expect(mockApiFetch).toHaveBeenCalledWith(
      "/auth/logout",
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("refresh updates user and status", async () => {
    mockApiFetch
      .mockResolvedValueOnce({ userId: 1, userName: "alice" })
      .mockResolvedValueOnce({ userId: 2, userName: "bob" });

    await renderWithProvider(<Consumer />);
    expect(screen.getByTestId("status").textContent).toBe("authenticated");
    expect(screen.getByTestId("user").textContent).toBe("alice");

    // Simulate a fresh refresh call.
    act(() => {
      screen.getByTestId("refresh").click();
    });

    await waitFor(() =>
      expect(screen.getByTestId("user").textContent).toBe("bob"),
    );

    expect(screen.getByTestId("user").textContent).toBe("bob");
    expect(screen.getByTestId("status").textContent).toBe("authenticated");
  });
});
