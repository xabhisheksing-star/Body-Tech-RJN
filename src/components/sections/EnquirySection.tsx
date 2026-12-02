"use client";

import { useRef, useState } from "react";
import { AlertCircle, ArrowUpRight, CheckCircle2, Send } from "lucide-react";
import { GYM_CONFIG } from "@/data/gym-config";
import {
  buildWhatsAppEnquiryUrl,
  validateEnquiry,
  type EnquiryPayload,
  type EnquiryValidationErrors,
} from "@/lib/enquiry";

interface EnquirySectionProps {
  preferredZone?: string;
}

export function EnquirySection({ preferredZone }: EnquirySectionProps) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [fitnessGoalInput, setFitnessGoalInput] = useState<string | null>(null);
  const [membershipOption, setMembershipOption] = useState<string>(
    GYM_CONFIG.membershipOptions[0]
  );

  const fitnessGoal =
    fitnessGoalInput ??
    (preferredZone
      ? `Interested in ${preferredZone} training and floor access.`
      : "");

  const [touched, setTouched] = useState<Record<keyof EnquiryValidationErrors, boolean>>({
    fullName: false,
    phone: false,
    fitnessGoal: false,
    membershipOption: false,
  });
  const [errors, setErrors] = useState<EnquiryValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [submittedRefId, setSubmittedRefId] = useState<string | null>(null);
  const [submittedPayload, setSubmittedPayload] = useState<EnquiryPayload | null>(null);

  const fullNameRef = useRef<HTMLInputElement | null>(null);
  const phoneRef = useRef<HTMLInputElement | null>(null);
  const goalRef = useRef<HTMLTextAreaElement | null>(null);
  const optionRef = useRef<HTMLSelectElement | null>(null);

  const runFieldValidation = (
    nextValues?: Partial<EnquiryPayload>,
    activeField?: keyof EnquiryValidationErrors
  ) => {
    const result = validateEnquiry({
      fullName,
      phone,
      fitnessGoal,
      membershipOption,
      preferredZone,
      ...nextValues,
    });
    if (activeField) {
      setErrors((prev) => ({
        ...prev,
        [activeField]: result.errors[activeField],
      }));
    } else {
      setErrors(result.errors);
    }
    return result;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched({
      fullName: true,
      phone: true,
      fitnessGoal: true,
      membershipOption: true,
    });

    const validation = runFieldValidation();
    if (!validation.valid) {
      setStatusMessage("Please fix the highlighted fields before submitting.");
      if (validation.errors.fullName) fullNameRef.current?.focus();
      else if (validation.errors.phone) phoneRef.current?.focus();
      else if (validation.errors.membershipOption) optionRef.current?.focus();
      else if (validation.errors.fitnessGoal) goalRef.current?.focus();
      return;
    }

    setSubmitting(true);
    setStatusMessage("");
    setSubmittedRefId(null);

    try {
      const response = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validation.sanitized),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        referenceId?: string;
        errors?: EnquiryValidationErrors;
        message?: string;
      };

      if (!response.ok || !data.ok) {
        if (data.errors) setErrors(data.errors);
        setStatusMessage(
          data.message ?? "Could not validate enquiry. Please check your details."
        );
        return;
      }

      setSubmittedRefId(data.referenceId ?? "BTG-SUBMITTED");
      setSubmittedPayload(validation.sanitized);
      setStatusMessage(
        `Enquiry received (${data.referenceId}). No unverified membership prices are quoted online; our team confirms plans directly.`
      );
    } catch {
      setStatusMessage(
        "Network error submitting the form. Please try again or reach out via Instagram @_bodytechgym_."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappDirectUrl = buildWhatsAppEnquiryUrl(
    GYM_CONFIG.contact.whatsapp,
    submittedPayload ?? {
      fullName,
      phone,
      fitnessGoal,
      membershipOption,
    }
  );

  return (
    <section
      id="enquire"
      aria-labelledby="enquiry-heading"
      className="section-transition relative overflow-hidden bg-gradient-to-b from-[#0c1220] via-[#130a0e] to-[#110a0d] py-16 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -left-24 top-1/3 h-80 w-80 rounded-full bg-[#ef4444]/10 blur-[120px]" />
        <div className="absolute -right-24 bottom-1/4 h-80 w-80 rounded-full bg-[#dfd72c]/10 blur-[120px]" />
      </div>
      <div className="mx-auto grid max-w-7xl grid-cols-[0.82fr_1.18fr] gap-3 px-3 sm:gap-10 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:px-8">
        <div className="gsap-parallax-slow">
          <div className="gsap-reveal">
            <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.2em] text-[#dfd72c] sm:text-xs sm:tracking-[0.24em]">
              Membership Desk
            </p>
          <h2
            id="enquiry-heading"
            className="font-display mt-1.5 text-2xl font-extrabold uppercase tracking-tight text-white sm:mt-2 sm:text-5xl"
          >
            MEMBERSHIP <span className="text-[#dfd72c]">ENQUIRY</span>
          </h2>
          <p className="mt-2.5 max-w-lg text-[11px] leading-relaxed text-zinc-300 sm:mt-4 sm:text-base">
            Share your training goals and preferred plan duration. Our desk on
            Kamala College Rd will confirm batch timings and membership options directly.
          </p>
          </div>
        </div>

        <div className="gsap-parallax-reverse">
          <form
            onSubmit={handleSubmit}
            noValidate
            aria-labelledby="enquiry-heading"
            className="gsap-reveal rounded-2xl border border-white/15 bg-[#0a0c10] p-6 shadow-2xl sm:p-8"
          >
          {/* Full Name */}
          <div className="mb-5 flex flex-col">
            <label
              htmlFor="enquiry-full-name"
              className="text-sm font-semibold text-zinc-100"
            >
              Full name <span className="text-[#dfd72c]" aria-hidden="true">*</span>
            </label>
            <span id="full-name-hint" className="mt-0.5 text-xs text-zinc-400">
              Enter your first and last name.
            </span>
            <input
              ref={fullNameRef}
              id="enquiry-full-name"
              name="fullName"
              type="text"
              required
              minLength={2}
              maxLength={100}
              autoComplete="name"
              enterKeyHint="next"
              value={fullName}
              aria-describedby={
                touched.fullName && errors.fullName
                  ? "full-name-hint full-name-error"
                  : "full-name-hint"
              }
              aria-invalid={touched.fullName && Boolean(errors.fullName)}
              onChange={(e) => {
                const next = e.target.value;
                setFullName(next);
                if (touched.fullName) runFieldValidation({ fullName: next }, "fullName");
              }}
              onBlur={() => {
                setTouched((prev) => ({ ...prev, fullName: true }));
                runFieldValidation(undefined, "fullName");
              }}
              className={`gym-input mt-2 w-full rounded-lg px-3.5 py-2.5 ${
                touched.fullName && errors.fullName ? "user-invalid-fallback" : ""
              }`}
            />
            <div
              id="full-name-error"
              className="field-error"
              data-visible={touched.fullName && Boolean(errors.fullName)}
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Error: {errors.fullName ?? "Please enter your full name."}
              </span>
            </div>
          </div>

          {/* Phone Number */}
          <div className="mb-5 flex flex-col">
            <label
              htmlFor="enquiry-phone"
              className="text-sm font-semibold text-zinc-100"
            >
              Phone number <span className="text-[#dfd72c]" aria-hidden="true">*</span>
            </label>
            <span id="phone-hint" className="mt-0.5 text-xs text-zinc-400">
              Format: 10-digit mobile number or +91 98765 43210.
            </span>
            <input
              ref={phoneRef}
              id="enquiry-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              required
              autoComplete="tel"
              enterKeyHint="next"
              value={phone}
              aria-describedby={
                touched.phone && errors.phone ? "phone-hint phone-error" : "phone-hint"
              }
              aria-invalid={touched.phone && Boolean(errors.phone)}
              onChange={(e) => {
                const next = e.target.value;
                setPhone(next);
                if (touched.phone) runFieldValidation({ phone: next }, "phone");
              }}
              onBlur={() => {
                setTouched((prev) => ({ ...prev, phone: true }));
                runFieldValidation(undefined, "phone");
              }}
              className={`gym-input mt-2 w-full rounded-lg px-3.5 py-2.5 ${
                touched.phone && errors.phone ? "user-invalid-fallback" : ""
              }`}
            />
            <div
              id="phone-error"
              className="field-error"
              data-visible={touched.phone && Boolean(errors.phone)}
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Error: {errors.phone ?? "Please enter a valid 10-15 digit phone number."}
              </span>
            </div>
          </div>

          {/* Preferred Membership Option */}
          <div className="mb-5 flex flex-col">
            <label
              htmlFor="enquiry-membership"
              className="text-sm font-semibold text-zinc-100"
            >
              Preferred membership option{" "}
              <span className="text-[#dfd72c]" aria-hidden="true">*</span>
            </label>
            <span id="membership-hint" className="mt-0.5 text-xs text-zinc-400">
              Select the enquiry category you want rate &amp; timing details for.
            </span>
            <select
              ref={optionRef}
              id="enquiry-membership"
              name="membershipOption"
              required
              value={membershipOption}
              aria-describedby={
                touched.membershipOption && errors.membershipOption
                  ? "membership-hint membership-error"
                  : "membership-hint"
              }
              aria-invalid={touched.membershipOption && Boolean(errors.membershipOption)}
              onChange={(e) => {
                const next = e.target.value;
                setMembershipOption(next);
                setTouched((prev) => ({ ...prev, membershipOption: true }));
                runFieldValidation({ membershipOption: next }, "membershipOption");
              }}
              className="gym-input mt-2 w-full rounded-lg px-3.5 py-2.5"
            >
              {GYM_CONFIG.membershipOptions.map((option) => (
                <option key={option} value={option} className="bg-[#0e1116] text-white">
                  {option}
                </option>
              ))}
            </select>
            <div
              id="membership-error"
              className="field-error"
              data-visible={touched.membershipOption && Boolean(errors.membershipOption)}
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Error: {errors.membershipOption ?? "Choose a membership option."}
              </span>
            </div>
          </div>

          {/* Fitness Goals */}
          <div className="mb-6 flex flex-col">
            <label
              htmlFor="enquiry-goals"
              className="text-sm font-semibold text-zinc-100"
            >
              Fitness goals <span className="text-[#dfd72c]" aria-hidden="true">*</span>
            </label>
            <span id="goals-hint" className="mt-0.5 text-xs text-zinc-400">
              Share your goal (e.g. strength building, hypertrophy, fat loss, beginner
              onboarding) and preferred workout time.
            </span>
            <textarea
              ref={goalRef}
              id="enquiry-goals"
              name="fitnessGoal"
              rows={3}
              required
              minLength={4}
              maxLength={400}
              value={fitnessGoal}
              aria-describedby={
                touched.fitnessGoal && errors.fitnessGoal
                  ? "goals-hint goals-error"
                  : "goals-hint"
              }
              aria-invalid={touched.fitnessGoal && Boolean(errors.fitnessGoal)}
              onChange={(e) => {
                const next = e.target.value;
                setFitnessGoalInput(next);
                if (touched.fitnessGoal)
                  runFieldValidation({ fitnessGoal: next }, "fitnessGoal");
              }}
              onBlur={() => {
                setTouched((prev) => ({ ...prev, fitnessGoal: true }));
                runFieldValidation(undefined, "fitnessGoal");
              }}
              className={`gym-input mt-2 w-full resize-y rounded-lg px-3.5 py-2.5 ${
                touched.fitnessGoal && errors.fitnessGoal ? "user-invalid-fallback" : ""
              }`}
            />
            <div
              id="goals-error"
              className="field-error"
              data-visible={touched.fitnessGoal && Boolean(errors.fitnessGoal)}
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Error: {errors.fitnessGoal ?? "Please describe your fitness goals."}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#dfd72c] px-6 py-3.5 text-sm font-extrabold uppercase tracking-[0.16em] text-black transition-colors hover:bg-[#e8ef3d] disabled:cursor-wait disabled:opacity-75"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            {submitting ? "Submitting Enquiry..." : "Submit Enquiry"}
          </button>

          {/* Polite Live Region for Feedback */}
          <div aria-live="polite" className="mt-4">
            {statusMessage && (
              <div
                className={`rounded-xl border p-4 text-sm ${
                  submittedRefId
                    ? "border-[#dfd72c]/55 bg-[#dfd72c]/10 text-zinc-100"
                    : "border-red-400/50 bg-red-500/10 text-red-200"
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {submittedRefId ? (
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#dfd72c]"
                      aria-hidden="true"
                    />
                  ) : (
                    <AlertCircle
                      className="mt-0.5 h-5 w-5 shrink-0 text-red-400"
                      aria-hidden="true"
                    />
                  )}
                  <div className="space-y-2">
                    <p>{statusMessage}</p>
                    {submittedRefId && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {whatsappDirectUrl ? (
                          <a
                            href={whatsappDirectUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-10 items-center gap-1.5 rounded-md bg-[#dfd72c] px-3.5 text-xs font-extrabold uppercase tracking-wider text-black"
                          >
                            Continue on WhatsApp
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        ) : null}
                        <a
                          href={GYM_CONFIG.social.instagramUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-10 items-center gap-1.5 rounded-md border border-white/20 bg-black/60 px-3.5 text-xs font-semibold uppercase tracking-wider text-zinc-100 hover:border-[#dfd72c] hover:text-[#dfd72c]"
                        >
                          Message {GYM_CONFIG.social.instagramHandle}
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </form>
        </div>
      </div>
    </section>
  );
}
