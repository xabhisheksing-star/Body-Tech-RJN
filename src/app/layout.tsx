import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { GYM_CONFIG } from "@/data/gym-config";
import "./globals.css";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ),
  title: "BODY TECH GYM | Immersive 3D Fitness Destination — Rajnandgaon",
  description:
    "BODY TECH GYM on Kamala College Rd, Srishti Colony, Rajnandgaon, Chhattisgarh 491441. Explore our interactive 3D concept walkaround, strength, free weights, cardio, and functional zones.",
  keywords: [
    "BODY TECH GYM",
    "Rajnandgaon gym",
    "Srishti Colony gym",
    "Kamala College Rd gym",
    "strength training Rajnandgaon",
    "bodybuilding Rajnandgaon",
    "fitness Chhattisgarh 491441",
  ],
  openGraph: {
    title: "BODY TECH GYM — BUILT DIFFERENT. TRAIN DIFFERENT.",
    description:
      "Immersive 3D fitness experience for BODY TECH GYM, Kamala College Rd, Srishti Colony, Rajnandgaon, Chhattisgarh 491441.",
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: GYM_CONFIG.brand.logoJpgPath,
        width: 1024,
        height: 1024,
        alt: "BODY TECH GYM circular black and yellow logo",
      },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#050506",
  colorScheme: "dark",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ExerciseGym",
  name: GYM_CONFIG.brand.name,
  slogan: GYM_CONFIG.brand.heroHeadline,
  address: {
    "@type": "PostalAddress",
    streetAddress: GYM_CONFIG.location.street,
    addressLocality: GYM_CONFIG.location.city,
    addressRegion: GYM_CONFIG.location.state,
    postalCode: GYM_CONFIG.location.postalCode,
    addressCountry: "IN",
  },
  hasMap: GYM_CONFIG.location.mapsShortUrl,
  sameAs: [GYM_CONFIG.social.instagramUrl],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${barlowCondensed.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-[#050506] text-[#f5f6f8] antialiased selection:bg-[#dfd72c] selection:text-black">
        <a
          href="#main-content"
          className="visually-hidden fixed left-4 top-4 z-[100] rounded bg-[#dfd72c] px-4 py-2 text-sm font-bold text-black shadow-lg"
        >
          Skip to main content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
