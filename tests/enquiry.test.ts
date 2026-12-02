import { describe, expect, it } from "vitest";
import { GYM_CONFIG } from "@/data/gym-config";
import {
  buildWhatsAppEnquiryUrl,
  formatTelHref,
  sanitizeField,
  validateEnquiry,
} from "@/lib/enquiry";
import { POST } from "@/app/api/enquiry/route";

describe("GYM_CONFIG truthfulness & completeness", () => {
  it("contains exact verified address, Instagram, and Maps URLs", () => {
    expect(GYM_CONFIG.brand.name).toBe("BODY TECH GYM");
    expect(GYM_CONFIG.brand.heroHeadline).toBe("BUILT DIFFERENT. TRAIN DIFFERENT.");
    expect(GYM_CONFIG.brand.aboutHeadline).toBe(
      "YOUR FITNESS. YOUR DISCIPLINE. YOUR TRANSFORMATION."
    );
    expect(GYM_CONFIG.location.fullAddress).toBe(
      "Kamala College Rd, Srishti Colony, Rajnandgaon, Chhattisgarh 491441, India"
    );
    expect(GYM_CONFIG.social.instagramUrl).toBe(
      "https://www.instagram.com/_bodytechgym_/"
    );
    expect(GYM_CONFIG.location.mapsShortUrl).toBe(
      "https://maps.app.goo.gl/vyhS18nNmnRVLeG39"
    );
  });

  it("does not fabricate contact numbers when none are supplied", () => {
    expect(GYM_CONFIG.contact.phone).toBe("");
    expect(GYM_CONFIG.contact.whatsapp).toBe("");
    expect(formatTelHref(GYM_CONFIG.contact.phone)).toBeNull();
    expect(buildWhatsAppEnquiryUrl(GYM_CONFIG.contact.whatsapp)).toBeNull();
  });

  it("defines all 5 required 3D training zones", () => {
    const zoneNames = GYM_CONFIG.zones.map((z) => z.name);
    expect(zoneNames).toEqual([
      "STRENGTH ZONE",
      "FREE WEIGHTS ZONE",
      "CARDIO ZONE",
      "FUNCTIONAL TRAINING ZONE",
      "GENERAL WORKOUT FLOOR",
    ]);
  });
});

describe("Enquiry validation & helpers", () => {
  it("rejects empty, malformed, and XSS-containing inputs safely", () => {
    const empty = validateEnquiry({});
    expect(empty.valid).toBe(false);
    expect(empty.errors.fullName).toBeDefined();
    expect(empty.errors.phone).toBeDefined();
    expect(empty.errors.fitnessGoal).toBeDefined();
    expect(empty.errors.membershipOption).toBeDefined();

    const shortPhone = validateEnquiry({
      fullName: "Aarav Verma",
      phone: "12345",
      fitnessGoal: "Strength building",
      membershipOption: GYM_CONFIG.membershipOptions[0],
    });
    expect(shortPhone.valid).toBe(false);
    expect(shortPhone.errors.phone).toBeDefined();

    expect(sanitizeField("<script>alert(1)</script>  Hello")).toBe(
      "scriptalert(1)/script Hello"
    );
  });

  it("accepts valid Indian mobile number and builds WhatsApp URL when configured", () => {
    const res = validateEnquiry({
      fullName: "Rohan Sahu",
      phone: "+91 98765 43210",
      fitnessGoal: "Hypertrophy and deadlift progression",
      membershipOption: GYM_CONFIG.membershipOptions[1],
    });
    expect(res.valid).toBe(true);
    expect(res.errors).toEqual({});

    expect(formatTelHref("+91 98765 43210")).toBe("tel:+919876543210");
    const waUrl = buildWhatsAppEnquiryUrl("919876543210", res.sanitized);
    expect(waUrl).toContain("https://wa.me/919876543210?text=");
    expect(waUrl).toContain("Rohan%20Sahu");
  });

  it("handles POST /api/enquiry validation and valid submissions", async () => {
    const badReq = new Request("http://localhost:3000/api/enquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName: "A", phone: "000" }),
    });
    const badRes = await POST(badReq);
    expect(badRes.status).toBe(400);

    const goodReq = new Request("http://localhost:3000/api/enquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Neha Patel",
        phone: "9876543210",
        fitnessGoal: "Strength and functional conditioning",
        membershipOption: GYM_CONFIG.membershipOptions[0],
      }),
    });
    const goodRes = await POST(goodReq);
    expect(goodRes.status).toBe(200);
    const json = (await goodRes.json()) as { ok: boolean; referenceId: string };
    expect(json.ok).toBe(true);
    expect(json.referenceId).toMatch(/^BTG-/);
  });
});
