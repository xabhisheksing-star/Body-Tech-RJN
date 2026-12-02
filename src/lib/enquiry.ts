import { GYM_CONFIG } from "@/data/gym-config";

export interface EnquiryPayload {
  fullName: string;
  phone: string;
  fitnessGoal: string;
  membershipOption: string;
  preferredZone?: string;
}

export interface EnquiryValidationErrors {
  fullName?: string;
  phone?: string;
  fitnessGoal?: string;
  membershipOption?: string;
}

export interface EnquiryValidationResult {
  valid: boolean;
  errors: EnquiryValidationErrors;
  sanitized: EnquiryPayload;
}

export function sanitizeField(value: string, maxLength = 300): string {
  return value
    .replace(/[<>]/g, "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

export function normalizePhoneDigits(phone: string): string {
  return phone.replace(/[^\d]/g, "");
}

export function validateEnquiry(input: Partial<EnquiryPayload>): EnquiryValidationResult {
  const fullName = sanitizeField(input.fullName ?? "", 100);
  const phone = sanitizeField(input.phone ?? "", 24);
  const fitnessGoal = sanitizeField(input.fitnessGoal ?? "", 400);
  const membershipOption = sanitizeField(input.membershipOption ?? "", 80);
  const preferredZone = input.preferredZone
    ? sanitizeField(input.preferredZone, 60)
    : undefined;

  const errors: EnquiryValidationErrors = {};

  if (!fullName || fullName.length < 2) {
    errors.fullName = "Please enter your full name (at least 2 characters).";
  }

  const digits = normalizePhoneDigits(phone);
  if (!phone) {
    errors.phone = "Please enter a valid phone number so our team can reach you.";
  } else if (digits.length < 10 || digits.length > 15) {
    errors.phone = "Enter a 10 to 15 digit mobile or WhatsApp number (e.g. +91 98765 43210).";
  }

  if (!fitnessGoal || fitnessGoal.length < 4) {
    errors.fitnessGoal = "Share your primary fitness goal (e.g. muscle gain, fat loss, strength).";
  }

  const validOptions = new Set<string>(GYM_CONFIG.membershipOptions);
  if (!membershipOption || !validOptions.has(membershipOption)) {
    errors.membershipOption = "Please select one of the available membership enquiry options.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      fullName,
      phone,
      fitnessGoal,
      membershipOption,
      ...(preferredZone ? { preferredZone } : {}),
    },
  };
}

export function formatTelHref(phone: string): string | null {
  const cleaned = phone.replace(/[^\d+]/g, "");
  const digits = normalizePhoneDigits(cleaned);
  if (digits.length < 10) return null;
  return `tel:${cleaned}`;
}

export function buildWhatsAppEnquiryUrl(
  whatsappDigits: string,
  enquiry?: Partial<EnquiryPayload>
): string | null {
  const digits = normalizePhoneDigits(whatsappDigits);
  if (digits.length < 10) return null;
  const textParts = ["Hello BODY TECH GYM,"];
  if (enquiry?.fullName) textParts.push(`Name: ${sanitizeField(enquiry.fullName, 80)}`);
  if (enquiry?.membershipOption) {
    textParts.push(`Enquiry: ${sanitizeField(enquiry.membershipOption, 80)}`);
  }
  if (enquiry?.fitnessGoal) {
    textParts.push(`Goal: ${sanitizeField(enquiry.fitnessGoal, 200)}`);
  }
  if (textParts.length === 1) {
    textParts.push("I would like membership details for the Kamala College Rd branch.");
  }
  const encoded = encodeURIComponent(textParts.join(" | "));
  return `https://wa.me/${digits}?text=${encoded}`;
}
