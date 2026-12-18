/// <reference types="jest" />
import { useAuth } from "../../src/hooks/useAuth";
import { AuthContext } from "../../src/hooks/authContext";
import { renderHook } from "@testing-library/react";

describe("useAuth", () => {
  it("throws when used outside an AuthProvider", () => {
    let error: unknown = null;
    renderHook(() => {
      try {
        return useAuth();
      } catch (e) {
        error = e;
      }
    }, {
      wrapper: ({ children }: { children: React.ReactNode }) => <>{children}</>,
    });

    expect(error).toBeInstanceOf(Error);
    expect((error as Error).message).toBe(
      "useAuth must be used within an <AuthProvider>",
    );
  });

  it("returns the context value when used within a provider", () => {
    const ctxValue = {
      user: { userId: 1, userName: "test" },
      status: "authenticated" as const,
      error: null,
      login: jest.fn(),
      logout: jest.fn(),
      refresh: jest.fn(),
    };

    const { result } = renderHook(() => useAuth(), {
      wrapper: ({ children }: { children: React.ReactNode }) => (
        <AuthContext.Provider value={ctxValue}>{children}</AuthContext.Provider>
      ),
    });

    expect(result.current).toEqual(ctxValue);
  });
});
