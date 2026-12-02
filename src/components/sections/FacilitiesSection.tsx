"use client";

import { ArrowUpRight } from "lucide-react";
import { GYM_CONFIG, type ZoneId } from "@/data/gym-config";
import type { RenderQuality } from "@/lib/webgl";
import { FacilityMiniCanvas } from "@/components/three/FacilityMiniCanvas";

interface FacilitiesSectionProps {
  quality: RenderQuality;
  onFocusZoneInWalkaround: (zoneId: ZoneId) => void;
}

export function FacilitiesSection({
  quality,
  onFocusZoneInWalkaround,
}: FacilitiesSectionProps) {
  return (
    <section
      id="facilities"
      aria-labelledby="facilities-heading"
      className="relative border-t border-white/10 bg-[#080a0e] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="gsap-reveal flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono-tech text-xs font-semibold uppercase tracking-[0.24em] text-[#dfd72c]">
              3D Zone Previews
            </p>
            <h2
              id="facilities-heading"
              className="font-display mt-2 text-4xl font-extrabold uppercase tracking-tight text-white sm:text-5xl"
            >
              EXPLORE <span className="text-[#dfd72c]">FACILITIES</span>
            </h2>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-zinc-400 sm:text-sm">
            Drag each 3D equipment card to inspect its geometry, or jump directly into
            that bay inside the full 3D walkaround. (Concept visualization cards —
            editable per verified floor inventory.)
          </p>
        </div>

        <div className="gsap-stagger-grid mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {GYM_CONFIG.zones.map((zone) => (
            <article
              key={zone.id}
              className="gsap-stagger-card group flex flex-col justify-between rounded-2xl border border-white/12 bg-[#0c0e13] p-5 transition-colors hover:border-[#dfd72c]/55"
            >
              <div>
                <FacilityMiniCanvas
                  type={zone.previewType}
                  label={zone.shortLabel}
                  quality={quality}
                />

                <div className="mt-4 flex items-center justify-between">
                  <span className="font-mono-tech text-xs font-bold tracking-widest text-[#dfd72c]">
                    {zone.code}
                  </span>
                  <span className="rounded border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-zinc-400">
                    Concept Preview
                  </span>
                </div>

                <h3 className="font-display mt-2 text-2xl font-extrabold uppercase tracking-wide text-white">
                  {zone.name}
                </h3>
                <p className="mt-1 text-xs font-medium text-zinc-300">
                  {zone.tagline}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                  {zone.description}
                </p>
              </div>

              <div className="mt-5 border-t border-white/10 pt-4">
                <a
                  href="#hero"
                  onClick={() => onFocusZoneInWalkaround(zone.id)}
                  className="inline-flex min-h-11 w-full items-center justify-between rounded-lg border border-white/15 bg-black/50 px-3.5 text-xs font-bold uppercase tracking-wider text-zinc-100 transition-colors group-hover:border-[#dfd72c]/60 hover:bg-[#dfd72c] hover:text-black"
                >
                  <span>Inspect in 3D Walkaround</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
