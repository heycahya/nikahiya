import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { TestimonialForm } from "../TestimonialForm";

describe("TestimonialForm", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders nothing when order status is not selesai", () => {
    const { container } = render(
      <TestimonialForm
        kodeOrder="NKH-2027-0001"
        trackingToken="0123456789abcdef0123456789abcdef"
        orderStatus="dikerjakan"
        defaultDisplayName="Anin & Raka"
        existingTestimonial={null}
      />,
    );
    expect(container.innerHTML).toBe("");
  });

  it("submits rating, review up to 300 chars, and shows initials avatar preview", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          ok: true,
          data: {
            testimonialId: "t-1",
            statusModerasi: "menunggu_persetujuan",
            message:
              "Makasih, testimonimu sudah masuk. Admin cek dulu, baru tampil di website setelah disetujui.",
          },
        }),
        { status: 200 },
      ),
    );

    render(
      <TestimonialForm
        kodeOrder="NKH-2027-0001"
        trackingToken="0123456789abcdef0123456789abcdef"
        orderStatus="selesai"
        defaultDisplayName="Anin & Raka"
        existingTestimonial={null}
      />,
    );

    expect(screen.getByText("AR")).toBeInTheDocument();
    expect(screen.getByText("0/300")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Beri rating 5 dari 5" }));
    fireEvent.change(screen.getByLabelText(/Ulasan/i), {
      target: { value: "Rapi dan cepat selesai." },
    });
    expect(screen.getByText("23/300")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Kirim Testimoni" }));

    await waitFor(() => {
      expect(
        screen.getByText(
          "Makasih, testimonimu sudah masuk. Admin cek dulu, baru tampil di website setelah disetujui.",
        ),
      ).toBeInTheDocument();
    });
  });

  it("locks editing once testimonial has been moderated", () => {
    render(
      <TestimonialForm
        kodeOrder="NKH-2027-0001"
        trackingToken="0123456789abcdef0123456789abcdef"
        orderStatus="selesai"
        defaultDisplayName="Anin & Raka"
        existingTestimonial={{
          rating: 5,
          ulasan: "Sangat memuaskan!",
          namaTampilan: "Anin & Raka",
          statusModerasi: "disetujui",
        }}
      />,
    );

    expect(screen.getByText("Disetujui")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Kirim Testimoni" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Perbarui Testimoni" }),
    ).not.toBeInTheDocument();
  });
});
