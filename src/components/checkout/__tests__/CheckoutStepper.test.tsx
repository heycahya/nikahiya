import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CheckoutStepper } from "../CheckoutStepper";

describe("CheckoutStepper", () => {
  it("renders all 3 exact labels and marks the current step with aria-current", () => {
    render(<CheckoutStepper currentStep={2} />);
    expect(screen.getByText("1 Data")).toBeInTheDocument();
    expect(screen.getByText("2 Bayar")).toBeInTheDocument();
    expect(screen.getByText("3 Selesai")).toBeInTheDocument();
    expect(screen.getByText("2 Bayar").closest("li")).toHaveAttribute(
      "aria-current",
      "step",
    );
    expect(screen.getByText("1 Data").closest("li")).not.toHaveAttribute(
      "aria-current",
    );
  });
});
