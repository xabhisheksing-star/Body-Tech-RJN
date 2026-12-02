import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EnquirySection } from "@/components/sections/EnquirySection";
import { GymWorldExperience } from "@/components/sections/GymWorldExperience";
import { InfiniteReelCarousel } from "@/components/sections/InfiniteReelCarousel";
import { MembershipPlansSection } from "@/components/sections/MembershipPlansSection";
import { GYM_CONFIG } from "@/data/gym-config";
import { resetWebGLCache } from "@/lib/webgl";

beforeEach(() => {
  resetWebGLCache();
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("EnquirySection UI", () => {
  it("keeps errors hidden before interaction and validates after submit", async () => {
    render(<EnquirySection />);

    const errorBlocks = document.querySelectorAll('[data-visible="true"]');
    expect(errorBlocks.length).toBe(0);

    fireEvent.click(screen.getByRole("button", { name: /submit enquiry/i }));

    await waitFor(() => {
      expect(document.querySelectorAll('[data-visible="true"]').length).toBeGreaterThan(0);
    });
  });

  it("submits valid enquiry and renders confirmation reference ID", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({ ok: true, referenceId: "BTG-TEST123" }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    render(<EnquirySection preferredZone="STRENGTH ZONE" />);

    fireEvent.change(screen.getByLabelText(/full name/i), {
      target: { value: "Vikram Deshmukh" },
    });
    fireEvent.change(screen.getByLabelText(/phone number/i), {
      target: { value: "+91 98765 43210" },
    });
    fireEvent.change(screen.getByLabelText(/preferred membership option/i), {
      target: { value: GYM_CONFIG.membershipOptions[0] },
    });
    fireEvent.change(screen.getByLabelText(/fitness goals/i), {
      target: { value: "Strength & hypertrophy morning batch" },
    });

    fireEvent.click(screen.getByRole("button", { name: /submit enquiry/i }));

    await waitFor(() => {
      expect(screen.getByText(/BTG-TEST123/)).toBeInTheDocument();
    });
  });
});

describe("GymWorldExperience 2D Fallback & Navigation", () => {
  it("renders Scene 5 activation message and allows zone switching in 2D fallback", () => {
    const onSelectZone = vi.fn();
    const onSelectPreset = vi.fn();
    const onQualityChange = vi.fn();
    const onEnquireForZone = vi.fn();

    render(
      <GymWorldExperience
        activeZone="strength"
        activePreset="strength"
        transitionNonce={1}
        quality="balanced"
        onQualityChange={onQualityChange}
        onSelectZone={onSelectZone}
        onSelectPreset={onSelectPreset}
        onEnquireForZone={onEnquireForZone}
      />
    );

    expect(
      screen.getByText(/YOU'RE INSIDE BODY TECH GYM/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Interactive 2D Architectural Fallback Map/i)
    ).toBeInTheDocument();

    const cardioButtons = screen.getAllByRole("button", { name: /Z-03\s*CARDIO ZONE/i });
    expect(cardioButtons.length).toBeGreaterThanOrEqual(1);
    fireEvent.click(cardioButtons[0]);
    expect(onSelectZone).toHaveBeenCalledWith("cardio");

    fireEvent.click(screen.getByRole("button", { name: /Return to Main View/i }));
    expect(onSelectPreset).toHaveBeenCalledWith("overview");
  });
});

describe("InfiniteReelCarousel", () => {
  it("renders the 5 verified Instagram reels and supports arrow/keyboard/pause controls", () => {
    render(<InfiniteReelCarousel />);

    expect(
      screen.getByRole("region", { name: /BODY TECH GYM Instagram Reels/i })
    ).toBeInTheDocument();

    const iframes = document.querySelectorAll("iframe");
    expect(iframes.length).toBe(5);
    const srcs = Array.from(iframes).map((el) => el.getAttribute("src"));
    expect(srcs.some((s) => s?.includes("DgJkpUPxYix/embed/"))).toBe(true);
    expect(srcs.some((s) => s?.includes("DgG2484IzMi/embed/"))).toBe(true);
    expect(srcs.some((s) => s?.includes("DfGqJkExK4l/embed/"))).toBe(true);
    expect(srcs.some((s) => s?.includes("DfEinn7IrbS/embed/"))).toBe(true);
    expect(srcs.some((s) => s?.includes("DetqzXBIRXu/embed/"))).toBe(true);

    const pauseBtn = screen.getByRole("button", { name: /Pause auto-scroll/i });
    fireEvent.click(pauseBtn);
    expect(
      screen.getByRole("button", { name: /Resume auto-scroll/i })
    ).toHaveAttribute("aria-pressed", "true");

    const nextBtn = screen.getByRole("button", { name: /Next reel/i });
    const prevBtn = screen.getByRole("button", { name: /Previous reel/i });
    fireEvent.click(nextBtn);
    fireEvent.click(prevBtn);

    const carousel = screen.getByRole("region", {
      name: /BODY TECH GYM Instagram Reels/i,
    });
    fireEvent.keyDown(carousel, { key: "ArrowRight" });
    fireEvent.keyDown(carousel, { key: "ArrowLeft" });
  });

  it("supports image and video thumbnail items", () => {
    render(
      <InfiniteReelCarousel
        items={[
          {
            id: "img-1",
            mediaType: "image",
            title: "Floor Overview",
            badge: "PHOTO",
            imageUrl: "/images/bodytech-logo.jpg",
            alt: "BODY TECH GYM floor photo",
          },
          {
            id: "vid-1",
            mediaType: "video",
            title: "Strength Clip",
            badge: "VIDEO",
            videoUrl: "/videos/clip.mp4",
            thumbnailUrl: "/images/amit-ajmani.jpg",
          },
        ]}
      />
    );

    expect(
      screen.getAllByAltText("BODY TECH GYM floor photo").length
    ).toBeGreaterThanOrEqual(1);
    const videos = document.querySelectorAll("video");
    expect(videos.length).toBeGreaterThanOrEqual(1);
    expect(videos[0]?.getAttribute("poster")).toBe("/images/amit-ajmani.jpg");
  });
});

describe("MembershipPlansSection", () => {
  it("renders all 4 membership plans with verified INR pricing", () => {
    const onSelectPlan = vi.fn();
    render(<MembershipPlansSection onSelectPlan={onSelectPlan} />);

    expect(screen.getByText("1 Month")).toBeInTheDocument();
    expect(screen.getByText("Fitness")).toBeInTheDocument();
    expect(screen.getByText("₹1,500")).toBeInTheDocument();

    expect(screen.getByText("3 Months")).toBeInTheDocument();
    expect(screen.getByText("Strength")).toBeInTheDocument();
    expect(screen.getByText("₹4,500")).toBeInTheDocument();

    expect(screen.getByText("6 Months")).toBeInTheDocument();
    expect(screen.getByText("Power")).toBeInTheDocument();
    expect(screen.getByText("₹8,000")).toBeInTheDocument();

    expect(screen.getByText("12 Months")).toBeInTheDocument();
    expect(screen.getByText("Transformation")).toBeInTheDocument();
    expect(screen.getByText("₹15,000")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("link", { name: /Choose Transformation/i }));
    expect(onSelectPlan).toHaveBeenCalledWith("12 Months – Transformation");
  });
});
