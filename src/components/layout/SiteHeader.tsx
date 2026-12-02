"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Menu, X, MapPin } from "lucide-react";
import { GYM_CONFIG } from "@/data/gym-config";

const NAV_LINKS = [
  { href: "#reels", label: "Reels" },
  { href: "#about", label: "About" },
  { href: "#plans", label: "Plans" },
  { href: "#location", label: "Location" },
  { href: "#enquire", label: "Enquire" },
  { href: "#walkaround", label: "Zones" },
];

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || menuOpen
          ? "border-b border-white/10 bg-[#090a0d]/90 backdrop-blur-md"
          : "border-b border-white/5 bg-[#090a0d]/55 backdrop-blur-sm"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6 lg:px-8">
        <a
          href="#hero"
          className="group flex items-center gap-2.5 rounded-full py-0.5 pr-2 transition-opacity hover:opacity-95"
        >
          <Image
            src={GYM_CONFIG.brand.logoPngPath}
            alt="BODY TECH GYM circular black and yellow logo"
            width={40}
            height={40}
            priority
            className="h-10 w-10 rounded-full object-contain ring-1 ring-[#dfd72c]/55"
          />
          <div className="leading-[0.95]">
            <span className="font-display block text-lg font-extrabold tracking-wider text-white sm:text-xl">
              BODY TECH
            </span>
            <span className="font-mono-tech block text-[10px] font-bold tracking-[0.26em] text-[#dfd72c]">
              GYM · RAJNANDGAON
            </span>
          </div>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-full px-3 py-1.5 text-xs font-medium tracking-wide text-zinc-200 transition-colors hover:bg-white/10 hover:text-[#dfd72c]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <a
            href={GYM_CONFIG.location.mapsShortUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-[#dfd72c]/60 hover:text-[#dfd72c]"
          >
            <MapPin className="h-3.5 w-3.5 text-[#dfd72c]" aria-hidden="true" />
            Directions
          </a>
          <a
            href="#enquire"
            className="inline-flex min-h-9 items-center rounded-full bg-[#e6d67a] px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-black transition-transform hover:scale-[1.03] hover:bg-[#efe08a]"
          >
            Enquire Now
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors hover:border-[#dfd72c] hover:text-[#dfd72c] lg:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile"
          className="border-t border-white/10 bg-[#090a0d] px-4 pb-5 pt-3 lg:hidden"
        >
          <ul className="space-y-1">
            {NAV_LINKS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-11 items-center justify-between rounded-lg px-3 py-2 text-base font-semibold tracking-wide text-zinc-200 hover:bg-white/5 hover:text-[#dfd72c]"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <a
              href={GYM_CONFIG.location.mapsShortUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 text-sm font-semibold text-zinc-100"
            >
              <MapPin className="h-4 w-4 text-[#dfd72c]" aria-hidden="true" />
              Directions
            </a>
            <a
              href="#enquire"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-11 items-center justify-center rounded-full bg-[#e6d67a] px-3 text-sm font-extrabold uppercase tracking-wider text-black"
            >
              Enquire Now
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
