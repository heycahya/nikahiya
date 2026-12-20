import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { getInitials, TestimonialsSection } from "../TestimonialsSection";

describe("TestimonialsSection", () => {
  it("renders nothing at all when approved testimonials list is empty", () => {
    const { container } = render(<TestimonialsSection testimonials={[]} />);
    expect(container.innerHTML).toBe("");
    expect(screen.queryByText("Kata Mereka")).not.toBeInTheDocument();
  });

  it("renders initials avatar, display name, rating, review, and theme name when approved items exist", () => {
    expect(getInitials("Anin & Raka")).toBe("AR");
    expect(getInitials("Nadia")).toBe("N");

    render(
      <TestimonialsSection
        testimonials={[
          {
            id: "testi-1",
            templateId: "tpl-1",
            templateNama: "Azure Modern",
            rating: 5,
            ulasan: "Desainnya rapi dan tamu langsung suka.",
            namaTampilan: "Anin & Raka",
            urutanTampil: 1,
            dibuatPada: "2027-01-10T00:00:00Z",
          },
        ]}
      />,
    );

    expect(screen.getByText("Kata Mereka")).toBeInTheDocument();
    expect(screen.getByText("AR")).toBeInTheDocument();
    expect(screen.getByText("Anin & Raka")).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "Rating 5 dari 5" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Desainnya rapi dan tamu langsung suka."),
    ).toBeInTheDocument();
    expect(screen.getByText("Theme: Azure Modern")).toBeInTheDocument();
  });
});
