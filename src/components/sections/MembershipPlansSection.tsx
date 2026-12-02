"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Check, Flame, Sparkles } from "lucide-react";
import { GYM_CONFIG, type MembershipPlan } from "@/data/gym-config";

interface MembershipPlansSectionProps {
  plans?: MembershipPlan[];
  onSelectPlan?: (planTitle: string) => void;
}

function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export function MembershipPlansSection({
  plans = GYM_CONFIG.membershipPlans,
  onSelectPlan,
}: MembershipPlansSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const priceRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof window === "undefined") return;
    if (typeof window.matchMedia !== "function") return;

    const prefersReducedMotion =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      plans.forEach((plan, index) => {
        const el = priceRefs.current[index];
        if (el) el.textContent = formatInr(plan.priceInr);
      });
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // Dynamic staggered card entrance
      const validCards = cardRefs.current.filter(Boolean) as HTMLElement[];
      if (validCards.length > 0) {
        gsap.fromTo(
          validCards,
          { y: 48, scale: 0.94, autoAlpha: 0 },
          {
            y: 0,
            scale: 1,
            autoAlpha: 1,
            duration: 0.75,
            stagger: 0.1,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: section,
              start: "top 82%",
              toggleActions: "play none none reset",
            },
          }
        );
      }

      // 2.3s price drop animation from higher starting amount whenever reaching this section
      plans.forEach((plan, index) => {
        const el = priceRefs.current[index];
        if (!el) return;

        const counter = { value: plan.startPriceInr };
        gsap.fromTo(
          counter,
          { value: plan.startPriceInr },
          {
            value: plan.priceInr,
            duration: 2.3,
            delay: index * 0.1,
            ease: "power2.out",
            onStart: () => {
              el.textContent = formatInr(plan.startPriceInr);
            },
            onUpdate: () => {
              el.textContent = formatInr(counter.value);
            },
            scrollTrigger: {
              trigger: section,
              start: "top 80%",
              toggleActions: "play none none reset",
              onLeaveBack: () => {
                el.textContent = formatInr(plan.startPriceInr);
              },
            },
          }
        );
      });
    }, section);

    return () => ctx.revert();
  }, [plans]);

  const handleCardMouseMove = (
    e: MouseEvent<HTMLElement>,
    index: number
  ) => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia &&
      !window.matchMedia("(hover: hover)").matches
    ) {
      return;
    }
    const card = cardRefs.current[index];
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rotateY = ((x / rect.width) - 0.5) * 9;
    const rotateX = ((0.5 - y / rect.height)) * 9;

    card.style.setProperty("--mx", `${x}px`);
    card.style.setProperty("--my", `${y}px`);
    card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-6px)`;
  };

  const handleCardMouseLeave = (index: number) => {
    const card = cardRefs.current[index];
    if (!card) return;
    card.style.transform =
      "perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)";
  };

  return (
    <section
      id="plans"
      ref={sectionRef}
      aria-labelledby="plans-heading"
      className="section-transition relative overflow-hidden bg-gradient-to-b from-[#060b0d] via-[#071115] to-[#090d16] py-16 sm:py-28"
    >
      {/* Dynamic Neon Ambient Glow & Industrial Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="bg-industrial-grid absolute inset-0 opacity-45" />
        <div className="absolute -left-24 top-1/4 h-96 w-96 rounded-full bg-[#dfd72c]/16 blur-[120px]" />
        <div className="absolute -right-24 bottom-1/4 h-96 w-96 rounded-full bg-[#00f0ff]/12 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="gsap-reveal flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono-tech inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#dfd72c]">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              Membership Plans
            </p>
            <h2
              id="plans-heading"
              className="font-display mt-2 text-4xl font-extrabold uppercase leading-[0.95] tracking-tight text-white sm:text-5xl lg:text-6xl"
            >
              CHOOSE YOUR <span className="text-[#dfd72c]">COMMITMENT</span>
            </h2>
          </div>

          <p className="font-mono-tech text-xs uppercase tracking-[0.18em] text-zinc-400">
            Zero Hidden Fees · Rajnandgaon Floor Access
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:mt-12 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {plans.map((plan, index) => {
            const isFeatured = Boolean(plan.featured);
            const savings = plan.startPriceInr - plan.priceInr;

            return (
              <article
                key={plan.id}
                ref={(el) => {
                  cardRefs.current[index] = el;
                }}
                onMouseMove={(e) => handleCardMouseMove(e, index)}
                onMouseLeave={() => handleCardMouseLeave(index)}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-5 transition-[border-color,box-shadow,transform] duration-300 ease-out will-change-transform sm:p-6 ${
                  isFeatured
                    ? "border-[#dfd72c]/80 bg-gradient-to-b from-[#17180d] via-[#0c0e14] to-[#08090d] shadow-[0_24px_80px_rgba(223,215,44,0.22)]"
                    : "border-white/15 bg-gradient-to-b from-[#11141c] to-[#080a0f] hover:border-[#dfd72c]/60 hover:shadow-[0_20px_60px_rgba(223,215,44,0.12)]"
                }`}
              >
                {/* Cursor-tracking neon radial spotlight */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  style={{
                    background:
                      "radial-gradient(280px circle at var(--mx, 50%) var(--my, 30%), rgba(223, 215, 44, 0.16), transparent 70%)",
                  }}
                />

                {/* Top neon accent bar */}
                <div
                  aria-hidden="true"
                  className={`absolute inset-x-0 top-0 h-[3px] ${
                    isFeatured
                      ? "bg-gradient-to-r from-[#dfd72c] via-[#fff275] to-[#dfd72c]"
                      : "bg-gradient-to-r from-transparent via-[#dfd72c]/50 to-transparent opacity-40 transition-opacity group-hover:opacity-100"
                  }`}
                />

                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.2em] text-[#dfd72c]">
                      {plan.duration}
                    </span>
                    {plan.badge && (
                      <span
                        className={`font-mono-tech inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          isFeatured
                            ? "bg-[#dfd72c] text-black shadow-[0_0_18px_rgba(223,215,44,0.5)]"
                            : "border border-[#dfd72c]/45 bg-[#dfd72c]/10 text-[#dfd72c]"
                        }`}
                      >
                        {isFeatured && (
                          <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                        )}
                        {plan.badge}
                      </span>
                    )}
                  </div>

                  <h3 className="font-display mt-3 text-3xl font-extrabold uppercase tracking-wide text-white">
                    {plan.name}
                  </h3>

                  {/* Struck-through Standard Rate + Live 2.3s Dropping Price */}
                  <div className="mt-5 border-b border-white/10 pb-5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tech text-xs text-zinc-500 line-through">
                        {formatInr(plan.startPriceInr)}
                      </span>
                      {savings > 0 && (
                        <span className="font-mono-tech rounded bg-[#dfd72c]/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#dfd72c]">
                          DROP -{formatInr(savings)}
                        </span>
                      )}
                    </div>

                    <div className="mt-1.5 flex items-baseline gap-2">
                      <span
                        ref={(el) => {
                          priceRefs.current[index] = el;
                        }}
                        className="font-display text-4xl font-extrabold tracking-tight text-[#dfd72c] drop-shadow-[0_0_20px_rgba(223,215,44,0.3)] tabular-nums sm:text-5xl"
                      >
                        {formatInr(plan.priceInr)}
                      </span>
                      <span className="font-mono-tech text-xs font-semibold uppercase tracking-widest text-zinc-400">
                        INR
                      </span>
                    </div>
                  </div>

                  <ul className="mt-5 space-y-2.5 text-sm text-zinc-300">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5">
                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#dfd72c]/15 text-[#dfd72c]">
                          <Check className="h-3 w-3" aria-hidden="true" />
                        </span>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href="#enquire"
                  onClick={() => onSelectPlan?.(plan.title)}
                  className={`relative z-10 mt-7 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full text-xs font-extrabold uppercase tracking-[0.16em] transition-all duration-200 ${
                    isFeatured
                      ? "bg-[#dfd72c] text-black shadow-[0_8px_28px_rgba(223,215,44,0.35)] hover:bg-[#efe44d]"
                      : "border border-white/20 bg-white/5 text-white hover:border-[#dfd72c] hover:bg-[#dfd72c] hover:text-black"
                  }`}
                >
                  Choose {plan.name}
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </a>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
