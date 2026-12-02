"use client";

import { GYM_CONFIG } from "@/data/gym-config";

export function WhySection() {
  return (
    <section
      id="why-us"
      aria-labelledby="why-heading"
      className="relative border-t border-white/10 bg-[#050506] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="gsap-reveal max-w-2xl">
          <p className="font-mono-tech text-xs font-semibold uppercase tracking-[0.24em] text-[#dfd72c]">
            Standards & Pillars
          </p>
          <h2
            id="why-heading"
            className="font-display mt-2 text-4xl font-extrabold uppercase tracking-tight text-white sm:text-5xl"
          >
            WHY <span className="text-[#dfd72c]">BODY TECH GYM</span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
            Core training pillars structured with editable studio copy — zero
            unverified certifications, awards, or fabricated pricing claims.
          </p>
        </div>

        <div className="gsap-stagger-grid mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {GYM_CONFIG.whyPillars.map((pillar) => (
            <article
              key={pillar.id}
              className="gsap-stagger-card bg-brushed-metal flex flex-col justify-between rounded-2xl border border-white/12 p-6 transition-colors hover:border-[#dfd72c]/50"
            >
              <div>
                <span className="font-mono-tech inline-block rounded border border-[#dfd72c]/35 bg-[#dfd72c]/10 px-2.5 py-1 text-[11px] font-semibold tracking-widest text-[#dfd72c]">
                  {pillar.badge}
                </span>
                <h3 className="font-display mt-4 text-2xl font-extrabold uppercase tracking-wide text-white">
                  {pillar.title}
                </h3>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  {pillar.subtitle}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  {pillar.description}
                </p>
              </div>
              <p className="font-mono-tech mt-5 border-t border-white/10 pt-3 text-[10px] text-zinc-500">
                Editable: {pillar.editableField}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
