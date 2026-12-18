import { createApiClient } from "../../src/api/client";

const mockFetch = jest.fn<Promise<Response>, Parameters<typeof fetch>>();

function makeResponse(status: number, body = ""): Response {
  return {
    status,
    ok: status >= 200 && status < 300,
    json: async () => JSON.parse(body),
    text: async () => body,
  } as Response;
}

beforeEach(() => {
  jest.clearAllMocks();
  global.fetch = mockFetch;
});

describe("apiFetch refresh handling", () => {
  let apiFetch: ReturnType<typeof createApiClient>;

  beforeEach(() => {
    apiFetch = createApiClient("");
  });

  it("refreshes once and retries a request after an unauthorized response", async () => {
    mockFetch
      .mockResolvedValueOnce(makeResponse(401))
      .mockResolvedValueOnce(makeResponse(204))
      .mockResolvedValueOnce(makeResponse(200, JSON.stringify({ items: [] })));

    await expect(apiFetch<{ items: unknown[] }>("/forms")).resolves.toEqual({
      items: [],
    });

    expect(mockFetch).toHaveBeenNthCalledWith(
      1,
      expect.stringContaining("/forms"),
      expect.objectContaining({ credentials: "include" }),
    );
    expect(mockFetch).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining("/auth/refresh"),
      expect.objectContaining({
        method: "POST",
        credentials: "include",
      }),
    );
    expect(mockFetch).toHaveBeenNthCalledWith(
      3,
      expect.stringContaining("/forms"),
      expect.objectContaining({ credentials: "include" }),
    );
  });

  it("does not recursively refresh an unauthorized refresh request", async () => {
    mockFetch.mockResolvedValueOnce(
      makeResponse(401, JSON.stringify({ message: "Invalid refresh token" })),
    );

    await expect(apiFetch("/auth/refresh", { method: "POST" })).rejects.toThrow(
      "Invalid refresh token",
    );
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });
});
