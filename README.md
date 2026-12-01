# Menaka Perera | Personal Portfolio

Personal portfolio for Menaka Perera (graphic designer, video editor, Computer Science undergraduate at NSBM Green University, and founder of Meno Pixels). Built with Vite, React 19, TypeScript, Three.js, Postprocessing, N8AO, and GSAP in the Homebrew espresso, cream, and red-orange design system.

## Structure

- **Interactive 3D Opening (`src/lib/*`)**: Real-time Three.js mechanical keyboard with continuous preloader fly-through, hero hover/lean physics, exploded seven-layer stack with projected leader-line callouts, highlighted vibe row, accept key part breakdown, and amber backlight wave.
- **Featured Spotlight (`src/components/FeaturedSection.tsx`)**: Personal introduction with portrait and asymmetric showcase for the three Duothan 6.0 graphic design deliverables created for the IEEE Student Branch of NSBM Green University (Phase 2 Countdown Poster, Finalists Announcement Poster, Certificate of Participation).
- **Complete Work Archive (`src/components/WorkArchive.tsx`, `src/data/projects.ts`)**: All 26 projects (12 Design, 9 Video & Motion, 5 Web & Digital) with category filters, search, grid/list view toggle, and accessible `<dialog>` preview modal (`src/components/ProjectModal.tsx`) supporting full-resolution artwork, click-to-load YouTube embeds, and keyboard navigation.
- **Capabilities, Experience, Education & Contact**: Structured editorial accordion, timeline, and direct contact channels.

## Development

```bash
npm install
npm run dev
```

## Production Build & Netlify Deployment

```bash
npm run build
npm run preview
```

`netlify.toml` runs `npm run build` and publishes `dist/`.
