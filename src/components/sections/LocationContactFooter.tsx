"use client";

import Image from "next/image";
import {
  ArrowUpRight,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
} from "lucide-react";
import { GYM_CONFIG } from "@/data/gym-config";
import { buildWhatsAppEnquiryUrl, formatTelHref } from "@/lib/enquiry";
import { InstagramIcon } from "@/components/ui/InstagramIcon";

export function LocationSection() {
  return (
      <section
        id="location"
        aria-labelledby="location-heading"
        className="section-transition relative overflow-hidden bg-gradient-to-b from-[#090d16] via-[#0b1322] to-[#0c1220] py-16 sm:py-28"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute left-1/3 top-1/4 h-80 w-80 rounded-full bg-[#38bdf8]/10 blur-[120px]" />
        </div>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-stretch gap-8 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="gsap-parallax-slow flex flex-col">
              <div className="gsap-reveal flex flex-1 flex-col justify-between rounded-2xl border border-white/12 bg-[#0c0e13] p-6 sm:p-8">
              <div>
                <p className="font-mono-tech text-xs font-semibold uppercase tracking-[0.24em] text-[#dfd72c]">
                  Visit The Gym
                </p>
                <h2
                  id="location-heading"
                  className="font-display mt-2 text-4xl font-extrabold uppercase tracking-tight text-white sm:text-5xl"
                >
                  FIND US IN <span className="text-[#dfd72c]">RAJNANDGAON</span>
                </h2>

                <address className="mt-6 not-italic">
                  <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-black/50 p-4">
                    <MapPin
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#dfd72c]"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold text-white">{GYM_CONFIG.brand.name}</p>
                      <p className="mt-1 text-sm leading-relaxed text-zinc-300">
                        {GYM_CONFIG.location.fullAddress}
                      </p>
                    </div>
                  </div>
                </address>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={GYM_CONFIG.location.mapsShortUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-[#dfd72c] px-5 py-3 text-sm font-extrabold uppercase tracking-[0.15em] text-black transition-colors hover:bg-[#e8ef3d]"
                >
                  <Navigation className="h-4 w-4" aria-hidden="true" />
                  GET DIRECTIONS
                </a>
                <a
                  href={GYM_CONFIG.social.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-white/20 bg-black/60 px-4 py-3 text-xs font-bold uppercase tracking-wider text-zinc-100 hover:border-[#dfd72c] hover:text-[#dfd72c]"
                >
                  <InstagramIcon className="h-4 w-4" />
                  Instagram
                </a>
              </div>
              </div>
            </div>

            {/* Interactive Google Map Embed */}
            <div className="gsap-parallax-reverse flex flex-col">
              <div className="gsap-clip-reveal relative min-h-[340px] flex-1 overflow-hidden rounded-2xl border border-white/15 bg-[#0a0c10]">
              <iframe
                title="Google Map for BODY TECH GYM at Kamala College Rd, Srishti Colony, Rajnandgaon, Chhattisgarh 491441"
                src={GYM_CONFIG.location.mapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full min-h-[340px] w-full border-0 grayscale-[20%] contrast-[1.08]"
              />
              <div className="pointer-events-none absolute inset-x-3 bottom-3 flex justify-end">
                <a
                  href={GYM_CONFIG.location.mapsShortUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pointer-events-auto inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#dfd72c]/60 bg-black/85 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#dfd72c] backdrop-blur-md hover:bg-[#dfd72c] hover:text-black"
                >
                  Open in Google Maps
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
            </div>
          </div>
        </div>
      </section>
  );
}

export function SiteFooter() {
  const telHref = formatTelHref(GYM_CONFIG.contact.phone);
  const whatsappUrl = buildWhatsAppEnquiryUrl(GYM_CONFIG.contact.whatsapp);

  return (
    <>
      {/* Contact & Footer */}
      <footer
        id="contact"
        className="border-t border-white/10 bg-[#050506] pb-24 pt-16 md:pb-12"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-3">
            {/* Brand Block */}
            <div>
              <div className="flex items-center gap-3">
                <Image
                  src={GYM_CONFIG.brand.logoPngPath}
                  alt="BODY TECH GYM circular logo"
                  width={52}
                  height={52}
                  className="h-13 w-13 rounded-full object-contain ring-1 ring-[#dfd72c]/50"
                />
                <div>
                  <p className="font-display text-2xl font-extrabold tracking-wide text-white">
                    BODY TECH <span className="text-[#dfd72c]">GYM</span>
                  </p>
                  <p className="font-mono-tech text-[11px] tracking-widest text-zinc-400">
                    BUILT DIFFERENT. TRAIN DIFFERENT.
                  </p>
                </div>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-zinc-400">
                {GYM_CONFIG.location.fullAddress}
              </p>
            </div>

            {/* Connect & Social */}
            <div className="space-y-3">
              <p className="font-mono-tech text-xs font-semibold uppercase tracking-[0.22em] text-[#dfd72c]">
                Connect
              </p>

              <div className="rounded-xl border border-white/10 bg-[#0b0d11] p-4 text-sm">
                {telHref && (
                  <div className="mb-3 flex items-center gap-2 text-zinc-200">
                    <Phone className="h-4 w-4 text-[#dfd72c]" aria-hidden="true" />
                    <a href={telHref} className="font-semibold hover:text-[#dfd72c]">
                      {GYM_CONFIG.contact.phone}
                    </a>
                  </div>
                )}

                {whatsappUrl && (
                  <div className="mb-3 flex items-center gap-2 text-zinc-200">
                    <MessageCircle
                      className="h-4 w-4 text-[#dfd72c]"
                      aria-hidden="true"
                    />
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold hover:text-[#dfd72c]"
                    >
                      WhatsApp Chat
                    </a>
                  </div>
                )}

                <div className="flex items-center gap-2 text-zinc-200">
                  <InstagramIcon className="h-4 w-4 text-[#dfd72c]" />
                  <a
                    href={GYM_CONFIG.social.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#dfd72c] hover:text-[#e8ef3d]"
                  >
                    {GYM_CONFIG.social.instagramHandle}
                  </a>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <p className="font-mono-tech text-xs font-semibold uppercase tracking-[0.22em] text-[#dfd72c]">
                Navigate
              </p>
              <ul className="mt-3 grid grid-cols-2 gap-2 text-sm text-zinc-300">
                <li>
                  <a href="#walkaround" className="hover:text-[#dfd72c]">
                    Zones
                  </a>
                </li>
                <li>
                  <a href="#reels" className="hover:text-[#dfd72c]">
                    Reels
                  </a>
                </li>
                <li>
                  <a href="#about" className="hover:text-[#dfd72c]">
                    About
                  </a>
                </li>
                <li>
                  <a href="#plans" className="hover:text-[#dfd72c]">
                    Plans
                  </a>
                </li>
                <li>
                  <a href="#location" className="hover:text-[#dfd72c]">
                    Visit Us
                  </a>
                </li>
                <li>
                  <a href="#enquire" className="hover:text-[#dfd72c]">
                    Enquire
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
            <p>
              BODY TECH GYM · Kamala College Rd, Srishti Colony, Rajnandgaon,
              Chhattisgarh 491441
            </p>
            <p className="sm:text-right">
              Designed by{" "}
              <a
                href="https://rajcosmos.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-zinc-300 transition-colors hover:text-[#dfd72c]"
              >
                rajcosmos.com
              </a>
            </p>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Action Bar (Call / WhatsApp active automatically once verified numbers are set) */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/15 bg-[#050506]/95 px-3 py-2 backdrop-blur-md md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-3 gap-2">
          {telHref ? (
            <a
              href={telHref}
              className="flex min-h-11 items-center justify-center gap-1.5 rounded-md border border-white/15 bg-white/5 text-xs font-bold text-white"
            >
              <Phone className="h-3.5 w-3.5 text-[#dfd72c]" aria-hidden="true" />
              Call
            </a>
          ) : (
            <a
              href={GYM_CONFIG.location.mapsShortUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-11 items-center justify-center gap-1.5 rounded-md border border-white/15 bg-white/5 text-xs font-bold text-white"
            >
              <Navigation className="h-3.5 w-3.5 text-[#dfd72c]" aria-hidden="true" />
              Directions
            </a>
          )}

          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-11 items-center justify-center gap-1.5 rounded-md border border-white/15 bg-white/5 text-xs font-bold text-white"
            >
              <MessageCircle
                className="h-3.5 w-3.5 text-[#dfd72c]"
                aria-hidden="true"
              />
              WhatsApp
            </a>
          ) : (
            <a
              href={GYM_CONFIG.social.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-11 items-center justify-center gap-1.5 rounded-md border border-white/15 bg-white/5 text-xs font-bold text-white"
            >
              <InstagramIcon className="h-3.5 w-3.5 text-[#dfd72c]" />
              Instagram
            </a>
          )}

          <a
            href="#enquire"
            className="flex min-h-11 items-center justify-center rounded-md bg-[#dfd72c] text-xs font-extrabold uppercase tracking-wider text-black"
          >
            Enquire
          </a>
        </div>
      </div>
    </>
  );
}

export function LocationContactFooter() {
  return (
    <>
      <LocationSection />
      <SiteFooter />
    </>
  );
}
