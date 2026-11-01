/* Personal portfolio content. Original creative records remain in data.js.
 * Keep original record IDs stable so direct project links continue to work. */

const DIGITAL_PROJECTS = [
  { title: 'WanderRoute', category: 'AI & Web Development', type: 'digital', style: 'wanderroute', eyebrow: 'AI-POWERED TRAVEL', decoration: '↗', tagline: 'SRI LANKA, YOUR WAY', description: 'An AI-powered Sri Lanka trip planner that generates personalised itineraries with Llama 3.3 70B through the Groq API. Built for travellers exploring the island.', media: 'https://wanderroute.netlify.app/', github: 'https://github.com/menogt/wanderroute', tags: ['React', 'TypeScript', 'Groq API', 'Llama 3.3', 'Netlify'] },
  { title: 'Meno Arena', category: 'Platform Development', type: 'digital', style: 'arena', eyebrow: 'PLAY. COMPETE. CONNECT.', decoration: '×', tagline: 'AN ESPORTS PLATFORM', description: 'An esports platform for tournaments, leaderboards and community. Real-time data through Supabase, with a bold crimson and cyan visual identity.', media: 'https://meno-arena.vercel.app/', github: 'https://github.com/menogt/menosport-esport-platform', tags: ['React', 'TypeScript', 'Supabase', 'Tailwind', 'Vercel'] },
  { title: 'WanderQuest', category: 'Web Development', type: 'digital', style: 'wanderquest', eyebrow: 'THE ISLAND IS CALLING', decoration: '✳', tagline: 'TOURS & EXPERIENCES', description: 'A tour booking platform for Sri Lankan travel experiences, with destination browsing, tour listings and a booking flow for local operators.', media: 'https://wanderquest-tour-booking.vercel.app/', tags: ['React', 'TypeScript', 'Tailwind', 'Vercel'] },
  { title: 'Meno Pixels Studio', category: 'Creative Studio Website', type: 'digital', style: 'studio', eyebrow: 'INDEPENDENT CREATIVE STUDIO', decoration: '↗', tagline: 'DESIGN & DIGITAL', description: 'The agency website for Meno Pixels. A creative studio presence with scroll animations, interactive details and a showcase of creative and web services.', media: 'https://menopixels.studio/', tags: ['Next.js 15', 'TypeScript', 'Tailwind', 'Framer Motion'] },
  { title: 'Grand Amalya Hotel', category: 'Hospitality Website · Concept', type: 'digital', style: 'hotel', eyebrow: 'A HOSPITALITY CONCEPT', decoration: '✳', tagline: 'HOMAGAMA, SRI LANKA', description: 'A luxury hotel website concept for a Homagama venue. Created as a demonstration project for local hospitality businesses, with a considered editorial presentation.', media: 'https://grand-amalya.vercel.app/', tags: ['Astro v5', 'Hospitality', 'Vercel'], demo: true }
];
const PROJECT_PRESENTATION = [
  ['E-commerce / Promo film', 'A promotional edit built around an e-commerce concept. Product imagery, motion and pacing come together in a short-form video.'],
  ['E-commerce / Vector animation', 'An e-commerce vector animation exploring animated graphic elements and product storytelling.'],
  ['E-commerce / UI in motion', 'E-commerce UI mockups combined with vector animation to present a digital experience in motion.'],
  ['Wellbeing / Intro film', 'An introduction video for a mental wellbeing organisation.'],
  ['Knife / Product promo', 'A short promotional video centred on a knife product.'],
  ['Hotel booking / Promo film', 'A promotional video for a hotel booking website.'],
  ['Digital agency / Promo film', 'A promotional video project for a digital marketing agency.'],
  ['Gaming / Short-form edits', 'Short-form gaming content for TikTok and YouTube.'],
  ['Website / Promo film', 'A website promotional video presented through editing and motion.'],
  ['i3 Creation / Web promotion', 'A promotional graphic for i3 Creation’s web development services.'],
  ['IPL 2023 / Cricket campaign', 'A cricket campaign visual for the 2023 IPL season.'],
  ['SLITHM / Apparel identity', 'A blue polo shirt mockup that places the SLITHM identity on apparel.'],
  ['Island Sphere / Travel campaign', 'A tourism promotional design that brings destinations into the frame.'],
  ['Aluthgama / Product banner', 'A landscape banner design for Aluthgama.'],
  ['Food Fiesta / Event campaign', 'A promotional poster designed around a food event.'],
  ['Grade 6 / Interview announcement', 'An education announcement graphic for a Grade 6 interview.'],
  ['Pool Hut / Menu design', 'A food menu design for Pool Hut.'],
  ['Island Sphere / Testimonial', 'A tourism graphic built around a supplied client testimonial.']
];

// Order of projects in the complete collection: 0–17 creative, 18–22 digital.
const PROJECT_ORDER = [11, 2, 18, 10, 0, 19, 14, 13, 20, 1, 9, 21, 4, 16, 22, 3, 12, 5, 15, 6, 17, 7, 8];
