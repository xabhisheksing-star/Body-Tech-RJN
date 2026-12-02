import { NextResponse } from "next/server";
import { validateEnquiry } from "@/lib/enquiry";

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  if (!rawBody || typeof rawBody !== "object") {
    return NextResponse.json(
      { ok: false, error: "Enquiry payload must be a JSON object." },
      { status: 400 }
    );
  }

  const record = rawBody as Record<string, unknown>;
  const validation = validateEnquiry({
    fullName: typeof record.fullName === "string" ? record.fullName : "",
    phone: typeof record.phone === "string" ? record.phone : "",
    fitnessGoal: typeof record.fitnessGoal === "string" ? record.fitnessGoal : "",
    membershipOption:
      typeof record.membershipOption === "string" ? record.membershipOption : "",
    preferredZone:
      typeof record.preferredZone === "string" ? record.preferredZone : undefined,
  });

  if (!validation.valid) {
    return NextResponse.json(
      {
        ok: false,
        errors: validation.errors,
        message: "Please review the highlighted fields and try again.",
      },
      { status: 400 }
    );
  }

  const referenceId = `BTG-${Date.now().toString(36).toUpperCase()}`;

  return NextResponse.json(
    {
      ok: true,
      referenceId,
      receivedAt: new Date().toISOString(),
      enquiry: validation.sanitized,
      message:
        "Enquiry recorded locally in this web app session. Connect a CRM/webhook or WhatsApp number in src/data/gym-config.ts for automated dispatch.",
    },
    { status: 200 }
  );
}
