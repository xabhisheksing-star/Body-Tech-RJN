export type ZoneId =
  | "strength"
  | "free-weights"
  | "cardio"
  | "functional"
  | "workout-floor";

export type CameraPresetId = "overview" | "entrance" | ZoneId;

export type PreviewModelType =
  | "rack"
  | "dumbbell"
  | "treadmill"
  | "kettlebell"
  | "platform";

export interface GymZone {
  id: ZoneId;
  code: string;
  name: string;
  shortLabel: string;
  tagline: string;
  description: string;
  highlights: string[];
  conceptNote: string;
  previewType: PreviewModelType;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  hotspotPosition: [number, number, number];
  accentHex: string;
}

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface WhyPillar {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  editableField: string;
  badge: string;
}

export interface GalleryMediaItem {
  id: string;
  title: string;
  mediaType: "image" | "video" | "concept-slot";
  src?: string;
  poster?: string;
  caption: string;
  instagramUrl: string;
  statusLabel: string;
}

export type CarouselMediaItem =
  | {
      id: string;
      mediaType: "instagram";
      reelId: string;
      title: string;
      badge: string;
      instagramUrl: string;
      embedUrl: string;
    }
  | {
      id: string;
      mediaType: "video";
      title: string;
      badge: string;
      videoUrl: string;
      thumbnailUrl: string;
      instagramUrl?: string;
    }
  | {
      id: string;
      mediaType: "image";
      title: string;
      badge: string;
      imageUrl: string;
      alt: string;
      instagramUrl?: string;
    };

export interface MembershipPlan {
  id: string;
  duration: string;
  name: string;
  title: string;
  priceInr: number;
  startPriceInr: number;
  badge?: string;
  featured?: boolean;
  features: string[];
}

export const GYM_CONFIG = {
  brand: {
    name: "BODY TECH GYM",
    heroHeadline: "BUILT DIFFERENT. TRAIN DIFFERENT.",
    aboutHeadline: "YOUR FITNESS. YOUR DISCIPLINE. YOUR TRANSFORMATION.",
    cityLabel: "RAJNANDGAON · CHHATTISGARH",
    logoPngPath: "/images/bodytech-logo.png",
    logoJpgPath: "/images/bodytech-logo.jpg",
    conceptDisclaimer:
      "Conceptual 3D architectural recreation of BODY TECH GYM. Equipment layouts and interior proportions represent a concept visualization, not an exact 3D scan of the physical facility.",
  },
  location: {
    street: "Kamala College Rd, Srishti Colony",
    city: "Rajnandgaon",
    state: "Chhattisgarh",
    postalCode: "491441",
    country: "India",
    fullAddress:
      "Kamala College Rd, Srishti Colony, Rajnandgaon, Chhattisgarh 491441, India",
    mapsShortUrl: "https://maps.app.goo.gl/vyhS18nNmnRVLeG39",
    mapsEmbedUrl:
      "https://maps.google.com/maps?q=Body+Tech+Gym,+Kamala+College+Rd,+Srishti+Colony,+Rajnandgaon,+Chhattisgarh+491441,+India&t=&z=16&ie=UTF8&iwloc=&output=embed",
  },
  social: {
    instagramHandle: "@_bodytechgym_",
    instagramUrl: "https://www.instagram.com/_bodytechgym_/",
    reels: [
      {
        id: "reel-DgJkpUPxYix",
        mediaType: "instagram",
        reelId: "DgJkpUPxYix",
        title: "BODY TECH GYM · Floor Session 01",
        badge: "REEL 01",
        instagramUrl:
          "https://www.instagram.com/reel/DgJkpUPxYix/?knvt=MzRlODBiNWFlZA==&avpt=MzRlODBiNWFlZA==",
        embedUrl: "https://www.instagram.com/reel/DgJkpUPxYix/embed/",
      },
      {
        id: "reel-DgG2484IzMi",
        mediaType: "instagram",
        reelId: "DgG2484IzMi",
        title: "BODY TECH GYM · Training Energy 02",
        badge: "REEL 02",
        instagramUrl:
          "https://www.instagram.com/reel/DgG2484IzMi/?cnvx=MzRlODBiNWFlZA==&avpt=MzRlODBiNWFlZA==",
        embedUrl: "https://www.instagram.com/reel/DgG2484IzMi/embed/",
      },
      {
        id: "reel-DfGqJkExK4l",
        mediaType: "instagram",
        reelId: "DfGqJkExK4l",
        title: "BODY TECH GYM · Strength Culture 03",
        badge: "REEL 03",
        instagramUrl:
          "https://www.instagram.com/reel/DfGqJkExK4l/?jplx=MzRlODBiNWFlZA==&avpt=MzRlODBiNWFlZA==",
        embedUrl: "https://www.instagram.com/reel/DfGqJkExK4l/embed/",
      },
      {
        id: "reel-DfEinn7IrbS",
        mediaType: "instagram",
        reelId: "DfEinn7IrbS",
        title: "BODY TECH GYM · Workout Intensity 04",
        badge: "REEL 04",
        instagramUrl:
          "https://www.instagram.com/reel/DfEinn7IrbS/?bqrl=MzRlODBiNWFlZA==&avpt=MzRlODBiNWFlZA==",
        embedUrl: "https://www.instagram.com/reel/DfEinn7IrbS/embed/",
      },
      {
        id: "reel-DetqzXBIRXu",
        mediaType: "instagram",
        reelId: "DetqzXBIRXu",
        title: "BODY TECH GYM · Iron Discipline 05",
        badge: "REEL 05",
        instagramUrl:
          "https://www.instagram.com/reel/DetqzXBIRXu/?jplx=MzRlODBiNWFlZA==&avpt=MzRlODBiNWFlZA==",
        embedUrl: "https://www.instagram.com/reel/DetqzXBIRXu/embed/",
      },
    ] satisfies CarouselMediaItem[],
  },
  contact: {
    // EDITABLE: Enter verified phone number (e.g. "+91 98765 43210") once supplied by BODY TECH GYM.
    phone: "",
    // EDITABLE: Enter verified WhatsApp digits without '+' (e.g. "919876543210").
    whatsapp: "",
    hoursNote:
      "Confirm daily batch timings directly via Membership Enquiry or @_bodytechgym_ on Instagram.",
  },
  about: {
    lead: "An industrial strength and conditioning environment designed for focused lifters, everyday athletes, and beginners building lasting discipline in Rajnandgaon.",
    paragraphs: [
      "Located on Kamala College Rd in Srishti Colony, BODY TECH GYM centers its floor around purposeful strength progression, consistent coaching support, and an atmosphere engineered to eliminate distractions.",
      "Under the leadership of owner Amit Ajmani — President of the District Gym Association and President of the Rajnandgaon Weightlifting Association — BODY TECH GYM connects dedicated local lifters with competitive strength standards.",
    ],
    metrics: [
      { label: "Training Zones", value: "05", note: "Conceptual 3D floor" },
      { label: "Address", value: "491441", note: "Srishti Colony, Rajnandgaon" },
      { label: "Instagram", value: "LIVE", note: "@_bodytechgym_" },
    ],
    owner: {
      name: "Amit Ajmani",
      photoPath: "/images/amit-ajmani.jpg",
      photoAlt:
        "Amit Ajmani, Owner of BODY-TECH GYM and President of the District Gym Association and Rajnandgaon Weightlifting Association",
      eyebrow: "About Us · Founder & Leadership",
      bio: "BODY-TECH GYM is owned by Amit Ajmani, who serves as President of the District Gym Association and President of the Rajnandgaon Weightlifting Association. Active across regional strength and fitness platforms, he has also auditioned for Roadies and served as a judge across multiple events.",
      credentials: [
        {
          tag: "01 · OWNERSHIP",
          title: "Owner of BODY-TECH GYM",
          subtitle: "Kamala College Rd, Srishti Colony, Rajnandgaon",
        },
        {
          tag: "02 · GYM BODY",
          title: "President of District Gym Association",
          subtitle: "District-level gym and fitness leadership",
        },
        {
          tag: "03 · STRENGTH SPORT",
          title: "President of Rajnandgaon Weightlifting Association",
          subtitle: "Weightlifting association presidency in Rajnandgaon",
        },
        {
          tag: "04 · STAGE & JUDGING",
          title: "Roadies Audition & Multi-Event Judge",
          subtitle: "Auditioned for Roadies and judged multiple fitness events",
        },
      ],
    },
  },
  zones: [
    {
      id: "strength",
      code: "Z-01",
      name: "STRENGTH ZONE",
      shortLabel: "Strength Zone",
      tagline: "Power racks, Smith rig & selectorized machines",
      description:
        "Full-bay strength corridor equipped with a Squat Rack, Smith Machine, Cable Crossover, Lat Pulldown, Seated Row, Chest Press, Shoulder Press, 45° Leg Press, Leg Extension, and Adjustable Benches.",
      highlights: [
        "Squat Rack, Smith Machine & Cable Crossover",
        "Lat Pulldown, Seated Row, Chest & Shoulder Press",
        "45° Leg Press, Leg Extension & Adjustable Benches",
      ],
      conceptNote: "Conceptual 3D zone until verified against the physical facility.",
      previewType: "rack",
      cameraPosition: [-2.4, 3.6, -1.8],
      cameraTarget: [-8.8, 1.35, -5.2],
      hotspotPosition: [-8.5, 3.15, -4.8],
      accentHex: "#DFD72C",
    },
    {
      id: "free-weights",
      code: "Z-02",
      name: "FREE WEIGHTS ZONE",
      shortLabel: "Free Weights",
      tagline: "Graduated dumbbell racks, barbells & mirror wall",
      description:
        "Mirror-lined free-weight bay featuring dual-tier dumbbell racks across graduated weights, Olympic barbells, EZ curl bars, flat & incline benches, and plate storage trees.",
      highlights: [
        "Multi-size dumbbell wall & illuminated mirror bays",
        "Olympic barbells, EZ curl bars & plate trees",
        "Flat, incline & adjustable pressing benches",
      ],
      conceptNote: "Conceptual 3D zone — customize weight range in gym-config.ts.",
      previewType: "dumbbell",
      cameraPosition: [3.2, 3.3, -1.4],
      cameraTarget: [9.6, 1.25, -4.8],
      hotspotPosition: [9.4, 2.85, -4.8],
      accentHex: "#E8E246",
    },
    {
      id: "cardio",
      code: "Z-03",
      name: "CARDIO ZONE",
      shortLabel: "Cardio Zone",
      tagline: "Treadmills, upright bikes & elliptical trainers",
      description:
        "Dedicated endurance deck pairing commercial treadmills, stationary exercise bikes, and elliptical cross-trainers oriented for unobstructed floor sightlines.",
      highlights: [
        "3 motorized commercial treadmills with LED consoles",
        "Stationary upright/spin exercise bikes",
        "Dual-action stride elliptical machines",
      ],
      conceptNote: "Conceptual 3D zone — update exact cardio machine counts.",
      previewType: "treadmill",
      cameraPosition: [-3.4, 3.2, 5.2],
      cameraTarget: [-9.2, 1.25, 5.8],
      hotspotPosition: [-9.2, 2.65, 5.6],
      accentHex: "#D6E334",
    },
    {
      id: "functional",
      code: "Z-04",
      name: "FUNCTIONAL TRAINING ZONE",
      shortLabel: "Functional Zone",
      tagline: "Sprint turf, kettlebells, sled & conditioning rig",
      description:
        "High-traction marked sprint turf strip paired with a prowler push sled, graduated cast-iron kettlebells, plyometric boxes, heavy bag rig, and conditioning tools.",
      highlights: [
        "Marked sprint turf lane with loaded push sled",
        "Kettlebell rack & stacked plyometric boxes",
        "Overhead functional rig & conditioning station",
      ],
      conceptNote: "Conceptual 3D zone — customizable turf & rig layout.",
      previewType: "kettlebell",
      cameraPosition: [3.0, 3.3, 4.4],
      cameraTarget: [9.0, 1.05, 5.4],
      hotspotPosition: [9.0, 2.65, 5.2],
      accentHex: "#DFD72C",
    },
    {
      id: "workout-floor",
      code: "Z-05",
      name: "GENERAL WORKOUT FLOOR",
      shortLabel: "Workout Floor",
      tagline: "Central lifting platforms, mats & open arena",
      description:
        "Shock-absorbing central EPDM rubber floor anchored by dual oak-and-rubber Olympic lifting platforms, resting barbells, workout mats, and overhead industrial ceiling fans.",
      highlights: [
        "Dual oak-and-rubber lifting platforms & bumper plates",
        "Unrolled workout mats & core mobility bay",
        "Panoramic access to every surrounding zone",
      ],
      conceptNote: "Conceptual 3D zone — primary floor layout visualization.",
      previewType: "platform",
      cameraPosition: [0.4, 3.6, 5.4],
      cameraTarget: [0, 0.9, -2.5],
      hotspotPosition: [0, 2.55, -2.2],
      accentHex: "#EFE94A",
    },
  ] satisfies GymZone[],
  cameraPresets: [
    {
      id: "overview",
      label: "Main Gym View",
      position: [0.6, 5.4, 9.6],
      target: [0, 1.3, -2.6],
    },
    {
      id: "entrance",
      label: "Exterior & Doors",
      position: [-4.2, 2.6, 17.5],
      target: [0, 2.5, 10.5],
    },
    {
      id: "strength",
      label: "Strength Zone",
      position: [-2.4, 3.6, -1.8],
      target: [-8.8, 1.35, -5.2],
    },
    {
      id: "free-weights",
      label: "Free Weights",
      position: [3.2, 3.3, -1.4],
      target: [9.6, 1.25, -4.8],
    },
    {
      id: "cardio",
      label: "Cardio Zone",
      position: [-3.4, 3.2, 5.2],
      target: [-9.2, 1.25, 5.8],
    },
    {
      id: "functional",
      label: "Functional Zone",
      position: [3.0, 3.3, 4.4],
      target: [9.0, 1.05, 5.4],
    },
    {
      id: "workout-floor",
      label: "Workout Floor",
      position: [0.4, 3.6, 5.4],
      target: [0, 0.9, -2.5],
    },
  ] satisfies CameraPreset[],
  whyPillars: [
    {
      id: "environment",
      title: "Training Environment",
      subtitle: "Focused Industrial Atmosphere",
      description:
        "High-contrast lighting, dedicated training lanes, and purposeful spatial zoning designed to keep every session locked on execution.",
      editableField: "whyPillars[0] in src/data/gym-config.ts",
      badge: "01 · ENVIRONMENT",
    },
    {
      id: "equipment",
      title: "Available Equipment",
      subtitle: "Strength, Free Weights & Conditioning",
      description:
        "Structured around compound lifting stations, dumbbell bays, cardio machines, and functional tools. Update this card with verified machine brands and plate counts.",
      editableField: "whyPillars[1] in src/data/gym-config.ts",
      badge: "02 · EQUIPMENT",
    },
    {
      id: "experience",
      title: "Workout Experience",
      subtitle: "Discipline Over Distraction",
      description:
        "Logical floor flow from warm-up turf to heavy racks and conditioning decks so peak-hour workouts stay smooth and uninterrupted.",
      editableField: "whyPillars[2] in src/data/gym-config.ts",
      badge: "03 · EXPERIENCE",
    },
    {
      id: "support",
      title: "Trainer Support",
      subtitle: "Guided Onboarding & Floor Assistance",
      description:
        "Space reserved for verified trainer profiles, coaching availability, and floor guidance details once supplied by the BODY TECH GYM team.",
      editableField: "whyPillars[3] in src/data/gym-config.ts",
      badge: "04 · COACHING",
    },
    {
      id: "membership",
      title: "Membership Options",
      subtitle: "Transparent Enquiry-First Onboarding",
      description:
        "Flexible training durations and personal coaching enquiries without unverified pricing claims. Request current plans directly through the enquiry desk.",
      editableField: "whyPillars[4] in src/data/gym-config.ts",
      badge: "05 · MEMBERSHIP",
    },
  ] satisfies WhyPillar[],
  membershipPlans: [
    {
      id: "plan-1m",
      duration: "1 Month",
      name: "Fitness",
      title: "1 Month – Fitness",
      priceInr: 1500,
      startPriceInr: 2500,
      features: [
        "Full Strength & Cardio Floor Access",
        "Free Weights & Functional Zone",
        "General Floor Guidance",
      ],
    },
    {
      id: "plan-3m",
      duration: "3 Months",
      name: "Strength",
      title: "3 Months – Strength",
      priceInr: 4500,
      startPriceInr: 6000,
      features: [
        "All Fitness Floor & Machine Zones",
        "Structured Strength Progression",
        "Form & Technique Check-Ins",
      ],
    },
    {
      id: "plan-6m",
      duration: "6 Months",
      name: "Power",
      title: "6 Months – Power",
      priceInr: 8000,
      startPriceInr: 11000,
      badge: "POPULAR",
      features: [
        "Complete Hypertrophy & Power Access",
        "Split & Conditioning Routine Setup",
        "Priority Floor Coach Support",
      ],
    },
    {
      id: "plan-12m",
      duration: "12 Months",
      name: "Transformation",
      title: "12 Months – Transformation",
      priceInr: 15000,
      startPriceInr: 20000,
      badge: "BEST VALUE",
      featured: true,
      features: [
        "Year-Round Unlimited Gym Access",
        "Long-Term Body Transformation Track",
        "Full Competition & Strength Environment",
      ],
    },
  ] satisfies MembershipPlan[],
  membershipOptions: [
    "Monthly Training Enquiry",
    "Quarterly Plan Enquiry",
    "Half-Yearly Plan Enquiry",
    "Annual Transformation Enquiry",
    "Personal Training Enquiry",
    "Couple / Group Enquiry",
  ] as const,
  gallery: {
    instagramAccessNote:
      "Automated access to https://www.instagram.com/_bodytechgym_/ returns an Instagram login screen, so no unverified photos or videos were scraped. Add real downloaded photos or MP4/WebM clips to public/gallery/ and register them in src/data/gym-config.ts.",
    items: [
      {
        id: "ig-slot-1",
        title: "Strength Floor Reels & Highlights",
        mediaType: "concept-slot",
        caption:
          "Drop verified gym floor photos or training reels from @_bodytechgym_ here (public/gallery/floor-01.jpg).",
        instagramUrl: "https://www.instagram.com/_bodytechgym_/",
        statusLabel: "Awaiting Verified Instagram Media",
      },
      {
        id: "ig-slot-2",
        title: "Member Transformations & Sessions",
        mediaType: "concept-slot",
        caption:
          "Add authentic community posts or workout clips from @_bodytechgym_ once exported.",
        instagramUrl: "https://www.instagram.com/_bodytechgym_/",
        statusLabel: "Editable Gallery Slot",
      },
      {
        id: "ig-slot-3",
        title: "Equipment & Interior Walkthrough",
        mediaType: "concept-slot",
        caption:
          "Supports high-resolution JPG/WebP photos and muted/controls-enabled MP4 or WebM videos.",
        instagramUrl: "https://www.instagram.com/_bodytechgym_/",
        statusLabel: "Editable Video / Photo Slot",
      },
    ] as readonly GalleryMediaItem[],
  },
};
