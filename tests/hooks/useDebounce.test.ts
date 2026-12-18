import { renderHook, act } from "@testing-library/react";
import { useDebounce } from "../../src/hooks/useDebounce";

describe("useDebounce", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("returns the initial value immediately", () => {
    const { result } = renderHook(() => useDebounce("hello", 500));
    expect(result.current).toBe("hello");
  });

  it("updates the debounced value after the delay", () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 500),
      { initialProps: { value: "hello" } },
    );

    expect(result.current).toBe("hello");

    rerender({ value: "world" });
    expect(result.current).toBe("hello"); // not yet debounced

    act(() => {
      jest.advanceTimersByTime(500);
    });
    expect(result.current).toBe("world");
  });

  it("resets the timer when the value changes before the delay elapses", () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 500),
      { initialProps: { value: "hello" } },
    );

    rerender({ value: "world" });
    act(() => {
      jest.advanceTimersByTime(250);
    });
    expect(result.current).toBe("hello"); // still not debounced

    rerender({ value: "again" }); // resets the timer
    act(() => {
      jest.advanceTimersByTime(250);
    });
    expect(result.current).toBe("hello"); // still not debounced

    act(() => {
      jest.advanceTimersByTime(500);
    });
    expect(result.current).toBe("again");
  });

  it("defaults to a 500ms delay", () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value),
      { initialProps: { value: "hello" } },
    );

    rerender({ value: "world" });
    act(() => {
      jest.advanceTimersByTime(499);
    });
    expect(result.current).toBe("hello");

    act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(result.current).toBe("world");
  });

  it("cleans up the timer on unmount", () => {
    const { result, rerender, unmount } = renderHook(
      ({ value }) => useDebounce(value, 500),
      { initialProps: { value: "hello" } },
    );

    rerender({ value: "world" });
    unmount();

    // Advancing time after unmount should not throw or update.
    expect(() => {
      act(() => {
        jest.advanceTimersByTime(500);
      });
    }).not.toThrow();
    expect(result.current).toBe("hello");
  });
});
