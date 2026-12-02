"use client";

import Image from "next/image";
import { Award, Building2, ShieldCheck, Trophy } from "lucide-react";
import { GYM_CONFIG } from "@/data/gym-config";

const CREDENTIAL_ICONS = [Building2, ShieldCheck, Trophy, Award] as const;

const MARQUEE_PHRASES = [
  { text: "YOUR FITNESS", accent: false, outline: false },
  { text: "YOUR DISCIPLINE", accent: false, outline: true },
  { text: "YOUR TRANSFORMATION", accent: true, outline: false },
  { text: "@BODY TECH GYM", accent: false, outline: false },
] as const;

export function AboutSection() {
  const { owner } = GYM_CONFIG.about;

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="section-transition relative overflow-hidden bg-gradient-to-b from-[#0b0d14] via-[#10141e] to-[#060b0d] py-12 sm:py-20"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-28 top-1/2 h-96 w-96 -translate-y-1/2 rounded-full bg-[#dfd72c]/10 blur-[130px]" />
      </div>
      <h2 id="about-heading" className="sr-only">
        YOUR FITNESS. YOUR DISCIPLINE. YOUR TRANSFORMATION. @BODY TECH GYM
      </h2>

      {/* Part 1: Floating Kinetic Marquee Banner */}
      <div
        aria-hidden="true"
        className="group relative w-full overflow-hidden border-b border-white/10 py-6 sm:py-8"
      >
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#050506] to-transparent sm:w-28" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#050506] to-transparent sm:w-28" />

        <div className="flex w-max animate-[bodytech-marquee_26s_linear_infinite] items-center group-hover:[animation-play-state:paused] motion-reduce:animate-none">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center gap-8 pr-8 sm:gap-12 sm:pr-12">
              {MARQUEE_PHRASES.map((phrase) => (
                <span
                  key={`${copy}-${phrase.text}`}
                  className="flex items-center gap-8 sm:gap-12"
                >
                  <span
                    className={`font-display whitespace-nowrap text-4xl font-extrabold uppercase tracking-tight sm:text-6xl lg:text-7xl ${
                      phrase.accent
                        ? "text-[#dfd72c] drop-shadow-[0_0_24px_rgba(223,215,44,0.35)]"
                        : phrase.outline
                          ? "text-transparent [-webkit-text-stroke:1.5px_rgba(255,255,255,0.5)]"
                          : "text-white"
                    }`}
                  >
                    {phrase.text}
                  </span>
                  <span className="h-2.5 w-2.5 shrink-0 rotate-45 bg-[#dfd72c] shadow-[0_0_14px_rgba(223,215,44,0.85)]" />
                </span>
              ))}
            </div>
          ))}
        </div>

        <style>{`
          @keyframes bodytech-marquee {
            0% {
              transform: translate3d(0, 0, 0);
            }
            100% {
              transform: translate3d(-50%, 0, 0);
            }
          }
        `}</style>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Part 2: Owner & Leadership Profile (Amit Ajmani) */}
        <div
          id="owner-profile"
          className="mt-10 grid grid-cols-[0.76fr_1.24fr] items-center gap-3 overflow-hidden sm:mt-12 sm:gap-10 lg:mt-16 lg:grid-cols-[0.82fr_1.18fr] lg:gap-14"
        >
          {/* Portrait Frame */}
          <div className="gsap-parallax-slow">
            <div className="gsap-reveal-left relative mx-auto aspect-[3/4] w-full max-w-md overflow-hidden rounded-2xl border border-[#dfd72c]/40 bg-[#0b0d11] shadow-[0_24px_70px_rgba(0,0,0,0.72)]">
              <Image
                src={owner.photoPath}
                alt={owner.photoAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 440px"
                className="object-cover object-top"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 sm:p-6">
                <div>
                  <p className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.22em] text-[#dfd72c]">
                    Owner · BODY-TECH GYM
                  </p>
                  <p className="font-display mt-0.5 text-2xl font-extrabold uppercase tracking-wide text-white sm:text-3xl">
                    {owner.name}
                  </p>
                </div>
                <Image
                  src={GYM_CONFIG.brand.logoPngPath}
                  alt=""
                  width={44}
                  height={44}
                  aria-hidden="true"
                  className="h-11 w-11 shrink-0 rounded-full object-contain ring-1 ring-[#dfd72c]/70"
                />
              </div>
            </div>
          </div>

          {/* Verified Roles & Biography */}
          <div className="gsap-parallax-reverse">
            <div className="gsap-reveal-right">
              <p className="font-mono-tech text-[9px] font-semibold uppercase tracking-[0.18em] text-[#dfd72c] sm:text-xs sm:tracking-[0.24em]">
                {owner.eyebrow}
              </p>
              <h3 className="font-display mt-1.5 text-xl font-extrabold uppercase tracking-tight text-white sm:mt-2 sm:text-5xl">
                MEET <span className="text-[#dfd72c]">{owner.name.toUpperCase()}</span>
              </h3>
              <p className="mt-2 max-w-2xl text-[11px] leading-relaxed text-zinc-300 sm:mt-4 sm:text-base">
                {owner.bio}
              </p>

              <div className="gsap-stagger-grid mt-4 grid grid-cols-2 gap-2 sm:mt-7 sm:gap-4">
                {owner.credentials.map((cred, index) => {
                  const Icon = CREDENTIAL_ICONS[index] ?? Award;
                  return (
                    <article
                      key={cred.tag}
                      className="gsap-stagger-card bg-brushed-metal flex flex-col justify-between rounded-xl border border-white/12 p-2.5 transition-colors hover:border-[#dfd72c]/55 sm:p-5"
                    >
                      <div className="flex items-center justify-between gap-1.5 sm:gap-2">
                        <span className="font-mono-tech text-[8px] font-bold uppercase tracking-[0.14em] text-[#dfd72c] sm:text-[10px] sm:tracking-[0.2em]">
                          {cred.tag}
                        </span>
                        <Icon
                          className="h-3.5 w-3.5 shrink-0 text-[#dfd72c] sm:h-4 sm:w-4"
                          aria-hidden="true"
                        />
                      </div>
                      <div className="mt-1.5 sm:mt-2.5">
                        <h4 className="font-display text-xs font-extrabold uppercase leading-snug tracking-wide text-white sm:text-xl">
                          {cred.title}
                        </h4>
                        <p className="mt-0.5 text-[10px] leading-snug text-zinc-400 sm:mt-1 sm:text-xs sm:leading-relaxed">
                          {cred.subtitle}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#enquire"
                  className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#dfd72c] px-6 text-xs font-extrabold uppercase tracking-[0.16em] text-black transition-colors hover:bg-[#e8ef3d]"
                >
                  Join BODY-TECH GYM
                </a>
                <a
                  href={GYM_CONFIG.social.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/20 bg-white/5 px-5 text-xs font-bold uppercase tracking-[0.14em] text-zinc-200 transition-colors hover:border-[#dfd72c] hover:text-[#dfd72c]"
                >
                  Follow {GYM_CONFIG.social.instagramHandle}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
