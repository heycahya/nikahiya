import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("../actions", () => ({
  signInAdmin: vi.fn(),
}));

import { LoginForm } from "../LoginForm";

describe("Admin LoginForm", () => {
  it("renders email, password, submit button with 44px touch targets and no signup link", () => {
    render(<LoginForm />);

    const emailInput = screen.getByLabelText("Email Admin");
    const passwordInput = screen.getByLabelText("Kata Sandi");
    const submitButton = screen.getByRole("button", {
      name: "Masuk Dashboard",
    });

    expect(emailInput).toHaveAttribute("type", "email");
    expect(emailInput).toHaveClass("min-h-[44px]", "text-[16px]");
    expect(passwordInput).toHaveAttribute("type", "password");
    expect(passwordInput).toHaveClass("min-h-[44px]", "text-[16px]");
    expect(submitButton).toHaveAttribute("type", "submit");

    expect(screen.queryByText(/daftar/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/buat akun/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/sign up/i)).not.toBeInTheDocument();
  });
});
