import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FaqSection } from "../FaqSection";

const FAQ_ITEMS = [
  { pertanyaan: "Pertanyaan 1?", jawaban: "Jawaban 1." },
  { pertanyaan: "Pertanyaan 2?", jawaban: "Jawaban 2." },
  { pertanyaan: "Pertanyaan 3?", jawaban: "Jawaban 3." },
  { pertanyaan: "Pertanyaan 4?", jawaban: "Jawaban 4." },
  { pertanyaan: "Pertanyaan 5?", jawaban: "Jawaban 5." },
];

describe("FaqSection", () => {
  it("renders 5 accordion questions and toggles aria-expanded properly", () => {
    render(<FaqSection items={FAQ_ITEMS} />);

    const first = screen.getByRole("button", { name: "Pertanyaan 1?" });
    const second = screen.getByRole("button", { name: "Pertanyaan 2?" });

    expect(screen.getAllByRole("button")).toHaveLength(5);
    expect(first).toHaveAttribute("aria-expanded", "true");
    expect(second).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(second);
    expect(first).toHaveAttribute("aria-expanded", "false");
    expect(second).toHaveAttribute("aria-expanded", "true");

    fireEvent.click(second);
    expect(second).toHaveAttribute("aria-expanded", "false");
  });
});
