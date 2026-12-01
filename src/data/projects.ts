export type ProjectKind = "design" | "video" | "digital";
export type ProjectLayout = "portrait" | "landscape" | "square" | "video" | "digital";

export interface ProjectItem {
  id: number;
  slug: string;
  title: string;
  displayTitle: string;
  category: string;
  kind: ProjectKind;
  layout: ProjectLayout;
  description: string;
  media: string;
  thumbnail?: string;
  optimizedStem?: string;
  width?: number;
  height?: number;
  featured?: boolean;
  client?: string;
  year?: string;
  github?: string;
  tags?: string[];
  style?: "wanderroute" | "arena" | "wanderquest" | "studio" | "hotel";
  eyebrow?: string;
  tagline?: string;
  demo?: boolean;
}

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const RAW_PROJECTS: Omit<ProjectItem, "slug">[] = [
  // 0–8: Video & Motion (original 9 records)
  {
    id: 0,
    title: "E-Commerce Style Promo Video Sample",
    displayTitle: "E-commerce / Promo film",
    category: "Video Editing",
    kind: "video",
    layout: "video",
    thumbnail: "/assets/images/video-thumbnails/e-commerce-style-promo-video-sample.png",
    optimizedStem: "e-commerce-style-promo-video-sample",
    width: 1440,
    height: 900,
    media: "https://www.youtube.com/shorts/wagatGentJw",
    description:
      "A promotional edit built around an e-commerce concept. Product imagery, motion and pacing come together in a short-form video.",
  },
  {
    id: 1,
    title: "E-Commerce Vector Animation",
    displayTitle: "E-commerce / Vector animation",
    category: "Motion Graphics",
    kind: "video",
    layout: "video",
    thumbnail: "/assets/images/video-thumbnails/e-commerce-vector-animation.png",
    optimizedStem: "e-commerce-vector-animation",
    width: 1536,
    height: 1024,
    media: "https://www.youtube.com/watch?v=I-ifqjG53xw",
    description: "An e-commerce vector animation built around animated graphic elements and product storytelling.",
  },
  {
    id: 2,
    title: "E-Commerce UI Mockup And Vector Animation",
    displayTitle: "E-commerce / UI in motion",
    category: "Motion Graphics",
    kind: "video",
    layout: "video",
    thumbnail: "/assets/images/video-thumbnails/e-commerce-ui-mockup-and-vector-animation.png",
    optimizedStem: "e-commerce-ui-mockup-and-vector-animation",
    width: 1536,
    height: 1024,
    media: "https://www.youtube.com/watch?v=fj4X9E_dRQc",
    description: "E-commerce UI mockups combined with vector animation to present a digital experience in motion.",
  },
  {
    id: 3,
    title: "Intro Video For A Mental Well Being Organization",
    displayTitle: "Wellbeing / Intro film",
    category: "Video Editing",
    kind: "video",
    layout: "video",
    thumbnail: "/assets/images/video-thumbnails/intro-video-for-a-mental-well-being-organization.png",
    optimizedStem: "intro-video-for-a-mental-well-being-organization",
    width: 1440,
    height: 900,
    media: "https://www.youtube.com/watch?v=lDl2oOGEckY",
    description: "An introduction video produced for a mental wellbeing organisation.",
  },
  {
    id: 4,
    title: "Knife Promo Short Video",
    displayTitle: "Knife / Product promo",
    category: "Video Editing",
    kind: "video",
    layout: "video",
    thumbnail: "/assets/images/video-thumbnails/knife-promo-short-video.png",
    optimizedStem: "knife-promo-short-video",
    width: 1536,
    height: 1024,
    media: "https://www.youtube.com/shorts/O12OTBM2qcU",
    description: "A short promotional video centred on a knife product.",
  },
  {
    id: 5,
    title: "Promo Video For Hotel Booking Site",
    displayTitle: "Hotel booking / Promo film",
    category: "Video Editing",
    kind: "video",
    layout: "video",
    thumbnail: "/assets/images/video-thumbnails/promo-video-for-hotel-booking-site.png",
    optimizedStem: "promo-video-for-hotel-booking-site",
    width: 1440,
    height: 900,
    media: "https://www.youtube.com/shorts/9wn5Ji7Y9HA",
    description: "A promotional video cut for a hotel booking website.",
  },
  {
    id: 6,
    title: "Promo Video For A Digital Marketing Agency",
    displayTitle: "Digital agency / Promo film",
    category: "Video Editing",
    kind: "video",
    layout: "video",
    thumbnail: "/assets/images/video-thumbnails/promo-video-for-a-digital-marketing-agency.png",
    optimizedStem: "promo-video-for-a-digital-marketing-agency",
    width: 1536,
    height: 1024,
    media: "https://www.youtube.com/shorts/wagatGentJw",
    description: "A promotional video project created for a digital marketing agency.",
  },
  {
    id: 7,
    title: "TikTok YouTube Gaming Reels",
    displayTitle: "Gaming / Short-form edits",
    category: "Short-form Content",
    kind: "video",
    layout: "video",
    thumbnail: "/assets/images/video-thumbnails/tiktok-youtube-gaming-reels.png",
    optimizedStem: "tiktok-youtube-gaming-reels",
    width: 1536,
    height: 1024,
    media: "https://www.youtube.com/shorts/O12OTBM2qcU",
    description: "Short-form gaming edits paced for TikTok and YouTube Shorts.",
  },
  {
    id: 8,
    title: "Website Promo Video",
    displayTitle: "Website / Promo film",
    category: "Video Editing",
    kind: "video",
    layout: "video",
    thumbnail: "/assets/images/video-thumbnails/website-promo-video.png",
    optimizedStem: "website-promo-video",
    width: 1536,
    height: 1024,
    media: "https://www.youtube.com/watch?v=UzdwLQtLVYQ",
    description: "A website promotional video built through tight editing and motion graphics.",
  },

  // 9–17: Original 9 Graphic Design records
  {
    id: 9,
    title: "I3 Promo Post1",
    displayTitle: "i3 Creation / Web promotion",
    category: "Social Media Design",
    kind: "design",
    layout: "portrait",
    thumbnail: "/assets/images/designs/i3-promo-post1.jpg",
    optimizedStem: "i3-promo-post1",
    width: 509,
    height: 720,
    media: "/assets/images/designs/i3-promo-post1.jpg",
    description: "A promotional graphic for i3 Creation's web development services.",
  },
  {
    id: 10,
    title: "IPL 2023 Banner 4",
    displayTitle: "IPL 2023 / Cricket campaign",
    category: "Social Media Design",
    kind: "design",
    layout: "portrait",
    thumbnail: "/assets/images/designs/ipl-2023-banner-4.png",
    optimizedStem: "ipl-2023-banner-4",
    width: 1080,
    height: 1350,
    media: "/assets/images/designs/ipl-2023-banner-4.png",
    description: "A cricket campaign visual designed for the 2023 IPL season.",
  },
  {
    id: 11,
    title: "SLITHM Polo Shirt Blue Mockup Blue",
    displayTitle: "SLITHM / Apparel identity",
    category: "Brand Visuals",
    kind: "design",
    layout: "landscape",
    thumbnail: "/assets/images/designs/slithm-polo-shirt-blue-mockup-blue.jpg",
    optimizedStem: "slithm-polo-shirt-blue-mockup-blue",
    width: 3000,
    height: 2000,
    media: "/assets/images/designs/slithm-polo-shirt-blue-mockup-blue.jpg",
    description: "A blue polo shirt mockup placing the SLITHM visual identity onto apparel.",
  },
  {
    id: 12,
    title: "Tour Post",
    displayTitle: "Island Sphere / Travel campaign",
    category: "Social Media Design",
    kind: "design",
    layout: "portrait",
    thumbnail: "/assets/images/designs/tour-post.png",
    optimizedStem: "tour-post",
    width: 1080,
    height: 1350,
    media: "/assets/images/designs/tour-post.png",
    description: "A tourism promotional design framing Sri Lankan destinations for social media.",
  },
  {
    id: 13,
    title: "Aluthgama Banner",
    displayTitle: "Aluthgama / Product banner",
    category: "Banner Design",
    kind: "design",
    layout: "landscape",
    thumbnail: "/assets/images/designs/aluthgama-banner.png",
    optimizedStem: "aluthgama-banner",
    width: 3556,
    height: 2000,
    media: "/assets/images/designs/aluthgama-banner.png",
    description: "A wide landscape banner created for Aluthgama.",
  },
  {
    id: 14,
    title: "Food Fiesta Post Ek",
    displayTitle: "Food Fiesta / Event campaign",
    category: "Social Media Design",
    kind: "design",
    layout: "portrait",
    thumbnail: "/assets/images/designs/food-fiesta-post-ek.jpg",
    optimizedStem: "food-fiesta-post-ek",
    width: 1587,
    height: 2245,
    media: "/assets/images/designs/food-fiesta-post-ek.jpg",
    description: "A promotional event poster designed around Food Fiesta.",
  },
  {
    id: 15,
    title: "Grade 6 Interview",
    displayTitle: "Grade 6 / Interview announcement",
    category: "Social Media Design",
    kind: "design",
    layout: "square",
    thumbnail: "/assets/images/designs/grade-6-interview.png",
    optimizedStem: "grade-6-interview",
    width: 2000,
    height: 2000,
    media: "/assets/images/designs/grade-6-interview.png",
    description: "An education announcement graphic designed for a Grade 6 interview.",
  },
  {
    id: 16,
    title: "Pool Hut Food Menu",
    displayTitle: "Pool Hut / Menu design",
    category: "Social Media Design",
    kind: "design",
    layout: "portrait",
    thumbnail: "/assets/images/designs/pool-hut-food-menu.png",
    optimizedStem: "pool-hut-food-menu",
    width: 595,
    height: 842,
    media: "/assets/images/designs/pool-hut-food-menu.png",
    description: "A printed and digital food menu layout designed for Pool Hut.",
  },
  {
    id: 17,
    title: "Tour Post Client Testimonial",
    displayTitle: "Island Sphere / Testimonial",
    category: "Social Media Design",
    kind: "design",
    layout: "portrait",
    thumbnail: "/assets/images/designs/tour-post-client-testimonial.png",
    optimizedStem: "tour-post-client-testimonial",
    width: 1080,
    height: 1350,
    media: "/assets/images/designs/tour-post-client-testimonial.png",
    description: "A tourism graphic built around a supplied client testimonial.",
  },

  // 18–22: 5 Web & Digital products
  {
    id: 18,
    title: "WanderRoute",
    displayTitle: "WanderRoute",
    category: "AI & Web Development",
    kind: "digital",
    layout: "digital",
    style: "wanderroute",
    eyebrow: "Travel Planner",
    tagline: "Sri Lanka, your way",
    description:
      "A Sri Lanka trip planner generating custom itineraries with Llama 3.3 70B through the Groq API, built for travellers exploring the island.",
    media: "https://wanderroute.netlify.app/",
    github: "https://github.com/menogt/wanderroute",
    tags: ["React", "TypeScript", "Groq API", "Llama 3.3", "Netlify"],
  },
  {
    id: 19,
    title: "Meno Arena",
    displayTitle: "Meno Arena",
    category: "Platform Development",
    kind: "digital",
    layout: "digital",
    style: "arena",
    eyebrow: "Play · Compete · Connect",
    tagline: "Esports platform",
    description:
      "An esports platform for tournaments, leaderboards and community brackets backed by real-time Supabase data.",
    media: "https://meno-arena.vercel.app/",
    github: "https://github.com/menogt/menosport-esport-platform",
    tags: ["React", "TypeScript", "Supabase", "Tailwind", "Vercel"],
  },
  {
    id: 20,
    title: "WanderQuest",
    displayTitle: "WanderQuest",
    category: "Web Development",
    kind: "digital",
    layout: "digital",
    style: "wanderquest",
    eyebrow: "Tours & Experiences",
    tagline: "Island booking flow",
    description:
      "A tour booking site for Sri Lankan travel experiences, featuring destination browsing, tour listings and a booking flow for local operators.",
    media: "https://wanderquest-tour-booking.vercel.app/",
    tags: ["React", "TypeScript", "Tailwind", "Vercel"],
  },
  {
    id: 21,
    title: "Meno Pixels Studio",
    displayTitle: "Meno Pixels Studio",
    category: "Creative Studio Website",
    kind: "digital",
    layout: "digital",
    style: "studio",
    eyebrow: "Independent Studio",
    tagline: "Design & digital",
    description:
      "The agency website for Meno Pixels, pairing scroll choreography and interactive details with a catalog of creative and web services.",
    media: "https://menopixels.studio/",
    tags: ["Next.js 15", "TypeScript", "Tailwind", "Framer Motion"],
  },
  {
    id: 22,
    title: "Grand Amalya Hotel",
    displayTitle: "Grand Amalya Hotel",
    category: "Hospitality Website · Concept",
    kind: "digital",
    layout: "digital",
    style: "hotel",
    eyebrow: "Hospitality Concept",
    tagline: "Homagama, Sri Lanka",
    description:
      "A luxury hotel website concept for a Homagama venue, crafted as an editorial demonstration for local hospitality businesses.",
    media: "https://grand-amalya.vercel.app/",
    tags: ["Astro v5", "Hospitality", "Vercel"],
    demo: true,
  },

  // 23–25: 3 New Duothan 6.0 Graphic Design works (IEEE Student Branch, NSBM Green University)
  {
    id: 23,
    title: "Duothan 6.0 Phase 2 Countdown Poster",
    displayTitle: "Duothan 6.0 / Phase 2 countdown",
    category: "Event Campaign Design",
    kind: "design",
    layout: "portrait",
    thumbnail: "/assets/images/designs/duothan-6-phase-2-countdown.jpg",
    width: 819,
    height: 1024,
    media: "/assets/images/designs/duothan-6-phase-2-countdown.jpg",
    featured: true,
    client: "IEEE Student Branch, NSBM Green University",
    year: "2026",
    tags: ["Event Identity", "Poster Design", "Duothan 6.0", "IEEE NSBM"],
    description:
      "Countdown campaign poster for Duothan 6.0 announcing three days to Phase 2, designed for the IEEE Student Branch of NSBM Green University with partner lockups.",
  },
  {
    id: 24,
    title: "Duothan 6.0 Finalists Announcement Poster",
    displayTitle: "Duothan 6.0 / Finalists reveal",
    category: "Event Campaign Design",
    kind: "design",
    layout: "portrait",
    thumbnail: "/assets/images/designs/duothan-6-finalists.jpg",
    width: 819,
    height: 1024,
    media: "/assets/images/designs/duothan-6-finalists.jpg",
    featured: true,
    client: "IEEE Student Branch, NSBM Green University",
    year: "2026",
    tags: ["Event Identity", "Announcement", "Duothan 6.0", "IEEE NSBM"],
    description:
      "Official finalist reveal poster presenting the 15 competing inter-university teams alongside IEEE chapter and sponsor credits for Duothan 6.0.",
  },
  {
    id: 25,
    title: "Duothan 6.0 Certificate of Participation",
    displayTitle: "Duothan 6.0 / Participation certificate",
    category: "Print & Certificate Design",
    kind: "design",
    layout: "landscape",
    thumbnail: "/assets/images/designs/duothan-6-certificate.jpg",
    width: 1024,
    height: 723,
    media: "/assets/images/designs/duothan-6-certificate.jpg",
    featured: true,
    client: "IEEE Student Branch, NSBM Green University",
    year: "2026",
    tags: ["Print Design", "Certificate", "Duothan 6.0", "IEEE NSBM"],
    description:
      "Formal Certificate of Participation crafted for the Duothan 6.0 Inter University DevOps Combat held on 6th August 2026 at NSBM Green University, balancing crimson geometry, gold accents and clear signatory hierarchy.",
  },
];

export const PROJECTS: ProjectItem[] = RAW_PROJECTS.map((item) => ({
  ...item,
  slug: slugify(item.title),
}));

// Natural display order across Design (12), Video (9) and Web (5)
export const PROJECT_ORDER: number[] = [
  11, 10, 23, 14, 24, 13, 12, 25, 9, 16, 15, 17,
  2, 0, 1, 4, 3, 5, 6, 7, 8,
  18, 19, 20, 21, 22,
];

export const ORDERED_PROJECTS: ProjectItem[] = PROJECT_ORDER.map((id) => PROJECTS[id]);

export function getOptimizedUrl(project: ProjectItem, width: 480 | 800 | 1280 = 800): string | undefined {
  if (!project.optimizedStem) return project.thumbnail;
  return `/assets/images/optimized/${project.optimizedStem}-${width}.webp`;
}

export function getSrcSet(project: ProjectItem): string | undefined {
  if (!project.optimizedStem) return undefined;
  return [480, 800, 1280].map((w) => `/assets/images/optimized/${project.optimizedStem}-${w}.webp ${w}w`).join(", ");
}

export function getYoutubeId(url: string): string | null {
  try {
    const parsed = new URL(url);
    const id =
      parsed.hostname === "youtu.be"
        ? parsed.pathname.slice(1)
        : parsed.pathname.startsWith("/shorts/")
          ? parsed.pathname.split("/")[2]
          : parsed.searchParams.get("v");
    return /^[a-zA-Z0-9_-]{11}$/.test(id || "") ? id : null;
  } catch {
    return null;
  }
}
