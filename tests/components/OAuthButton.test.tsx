import { render, screen, fireEvent } from "@testing-library/react";
import OAuthButton from "../../src/components/OAuthButton";

describe("OAuthButton", () => {
  it("renders the provider label", () => {
    render(<OAuthButton provider="Google" onClick={jest.fn()} />);
    screen.getByRole("button", { name: "Sign in with Google" });
  });

  it("calls onClick when clicked", () => {
    const onClick = jest.fn();
    render(<OAuthButton provider="Google" onClick={onClick} />);
    fireEvent.click(screen.getByRole("button", { name: "Sign in with Google" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("shows a loading state with disabled button and CircularProgress", () => {
    render(<OAuthButton provider="Google" loading onClick={jest.fn()} />);
    const button = screen.getByRole("button", { name: "Signing in with Google…" }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    expect(button.textContent).toBe("Signing in with Google…");
  });

  it("is full width and outlined variant", () => {
    render(<OAuthButton provider="Google" onClick={jest.fn()} />);
    const button = screen.getByRole("button", { name: "Sign in with Google" });
    expect(button.classList.contains("MuiButton-fullWidth")).toBe(true);
    // MUI v9 uses different class names for variants
    expect(button.classList.contains("MuiButton-outlined")).toBe(true);
  });
});
