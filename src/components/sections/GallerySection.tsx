"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowUpRight, Film, Image as ImageIcon, X } from "lucide-react";
import { GYM_CONFIG, type GalleryMediaItem } from "@/data/gym-config";
import { InstagramIcon } from "@/components/ui/InstagramIcon";

export function GallerySection() {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [selectedItem, setSelectedItem] = useState<GalleryMediaItem | null>(null);

  const openLightbox = (item: GalleryMediaItem) => {
    setSelectedItem(item);
    dialogRef.current?.showModal();
  };

  const closeLightbox = () => {
    dialogRef.current?.close();
    setSelectedItem(null);
  };

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="relative border-t border-white/10 bg-[#080a0e] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="gsap-reveal flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono-tech text-xs font-semibold uppercase tracking-[0.24em] text-[#dfd72c]">
              Instagram & Floor Media
            </p>
            <h2
              id="gallery-heading"
              className="font-display mt-2 text-4xl font-extrabold uppercase tracking-tight text-white sm:text-5xl"
            >
              BODY TECH <span className="text-[#dfd72c]">GALLERY</span>
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-300">
              Official showcase connected to{" "}
              <a
                href={GYM_CONFIG.social.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#dfd72c] underline underline-offset-4 hover:text-[#e8ef3d]"
              >
                {GYM_CONFIG.social.instagramHandle}
              </a>
              . Only verified gym media belongs here — no synthetic photos are
              represented as real gym interiors.
            </p>
          </div>

          <a
            href={GYM_CONFIG.social.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-md border border-[#dfd72c]/60 bg-[#dfd72c]/10 px-5 py-3 text-xs font-extrabold uppercase tracking-[0.16em] text-[#dfd72c] transition-colors hover:bg-[#dfd72c] hover:text-black"
          >
            <InstagramIcon className="h-4 w-4" />
            View {GYM_CONFIG.social.instagramHandle} on Instagram
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        {/* Honest Status Banner regarding Instagram automated fetch */}
        <div className="mt-6 rounded-xl border border-[#dfd72c]/30 bg-black/55 p-4 text-xs leading-relaxed text-zinc-300 sm:text-sm">
          <span className="font-mono-tech mr-2 font-bold uppercase tracking-wider text-[#dfd72c]">
            Media Status:
          </span>
          {GYM_CONFIG.gallery.instagramAccessNote}
        </div>

        {/* Media Grid */}
        <div className="gsap-stagger-grid mt-8 grid gap-6 md:grid-cols-3">
          {GYM_CONFIG.gallery.items.map((item) => (
            <article
              key={item.id}
              className="gsap-stagger-card group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/12 bg-[#0c0e13]"
            >
              {item.mediaType === "image" && item.src ? (
                <button
                  type="button"
                  onClick={() => openLightbox(item)}
                  className="gsap-clip-reveal relative aspect-[4/3] w-full overflow-hidden bg-black text-left"
                >
                  <Image
                    src={item.src}
                    alt={item.title}
                    width={800}
                    height={600}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </button>
              ) : item.mediaType === "video" && item.src ? (
                <div className="gsap-clip-reveal relative aspect-[4/3] w-full bg-black">
                  <video
                    controls
                    preload="none"
                    poster={item.poster}
                    width={800}
                    height={600}
                    className="h-full w-full object-cover"
                  >
                    <source src={item.src} type="video/mp4" />
                  </video>
                </div>
              ) : (
                <div className="gsap-clip-reveal bg-industrial-grid relative flex aspect-[4/3] flex-col items-center justify-center bg-[#090b0f] p-6 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#dfd72c]/45 bg-[#dfd72c]/10 text-[#dfd72c]">
                    {item.id.includes("3") ? (
                      <Film className="h-6 w-6" aria-hidden="true" />
                    ) : (
                      <ImageIcon className="h-6 w-6" aria-hidden="true" />
                    )}
                  </div>
                  <p className="font-mono-tech mt-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#dfd72c]">
                    {item.statusLabel}
                  </p>
                  <p className="mt-1.5 max-w-xs text-xs text-zinc-400">
                    {item.caption}
                  </p>
                </div>
              )}

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h3 className="font-display text-2xl font-bold uppercase tracking-wide text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                    {item.caption}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                  <span className="font-mono-tech text-[10px] uppercase tracking-widest text-zinc-500">
                    {GYM_CONFIG.social.instagramHandle}
                  </span>
                  <a
                    href={item.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-9 items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#dfd72c] hover:text-[#e8ef3d]"
                  >
                    Open Instagram
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>

        <details className="mt-6 rounded-xl border border-white/10 bg-black/50 p-4 text-xs text-zinc-300">
          <summary className="cursor-pointer font-semibold text-zinc-100">
            How to populate this gallery with real Instagram photos &amp; videos
          </summary>
          <p className="mt-2 leading-relaxed text-zinc-400">
            Place downloaded gym JPG/WebP photos or MP4 clips inside{" "}
            <code className="text-zinc-200">public/gallery/</code> and update{" "}
            <code className="text-zinc-200">GYM_CONFIG.gallery.items</code> in{" "}
            <code className="text-zinc-200">src/data/gym-config.ts</code> with{" "}
            <code className="text-zinc-200">mediaType: &quot;image&quot;</code> or{" "}
            <code className="text-zinc-200">&quot;video&quot;</code> and{" "}
            <code className="text-zinc-200">src: &quot;/gallery/your-file.jpg&quot;</code>.
          </p>
        </details>
      </div>

      {/* Native accessible modal dialog for full-size verified photos */}
      <dialog
        ref={dialogRef}
        aria-labelledby="gallery-dialog-title"
        className="m-auto max-w-3xl rounded-2xl border border-white/15 bg-[#090b0f] p-4 text-white backdrop:bg-black/80"
      >
        {selectedItem && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <h3 id="gallery-dialog-title" className="font-display text-2xl font-bold uppercase">
                {selectedItem.title}
              </h3>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Close preview"
                className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-md border border-white/15 bg-white/5 text-white hover:border-[#dfd72c]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            {selectedItem.src && (
              <Image
                src={selectedItem.src}
                alt={selectedItem.title}
                width={1200}
                height={900}
                className="max-h-[70vh] w-full rounded-lg object-contain"
              />
            )}
            <p className="text-sm text-zinc-300">{selectedItem.caption}</p>
          </div>
        )}
      </dialog>
    </section>
  );
}
