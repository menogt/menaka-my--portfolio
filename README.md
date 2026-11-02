# Menaka Perera — personal portfolio

An independent designer, video editor and developer’s personal portfolio. Meno Pixels appears as Menaka’s creative studio and as one of his digital projects.

## Experience

- A clean personal opening with Menaka’s chosen portrait, large typography and subtle portrait parallax.
- A pinned visual archive with original artwork moving at different depths as the visitor scrolls.
- Six selected projects initially, with access to all **23 existing entries**: 9 video/motion, 9 design and 5 digital products.
- Category filters, search, gallery/index views and direct project links.
- Full-resolution artwork previews, keyboard navigation and previous/next project controls.
- Click-to-load YouTube embeds, with a direct YouTube fallback if the player does not load.
- A personal introduction, grouped skills, résumé-based experience and education, and personal email, WhatsApp and GitHub links.
- Mobile layouts, native scrolling, reduced-motion support and visible keyboard focus.

## Content organization

| File | Purpose |
| --- | --- |
| `index.html` | Personal introduction, visual archive, collection, skills, experience, education and contact |
| `js/data.js` | Original 18 creative records and original media URLs; retained unchanged |
| `js/catalog.js` | Display names, descriptions, five digital projects and collection order |
| `js/main.js` | Filtering, project viewer, navigation and animation |
| `css/style.css` | Responsive layout, type, colors and motion styling |
| `assets/images/designs/` | Original design artwork, unchanged |
| `assets/images/video-thumbnails/` | Original video thumbnails, unchanged |
| `assets/images/optimized/` | Smaller WebP copies in three sizes |
| `assets/images/personal/` | The portrait selected by Menaka |
| `assets/fonts/` | Locally hosted fonts and their licenses |

Original studio logos are preserved in `assets/logos/`. The personal site uses a separate MP monogram.

## Preview

No install or build step is required. From this folder, run:

```sh
python -m http.server 4173 --bind 127.0.0.1
```

Open `http://127.0.0.1:4173/` in your browser. A server provides the most consistent behavior for embedded media.

## Netlify

`netlify.toml` publishes the repository root. There is no build command or framework dependency. The folder also supports manual static deployment.

The production branch is `main`, connected to the Netlify project `menaka-perera`. Use the repository root as the base and publish directory, with no build command. Deployment history in Netlify records the published commit and outcome.

## Existing content to review later

Nine video entries have seven unique YouTube destinations. The e-commerce promo and digital-agency promo share one URL. The knife promo and gaming-reels entry share another. Source URLs have been preserved, not guessed or replaced. The wellbeing introduction also has a more general marketing title on YouTube.

The five digital project covers are editorial title artwork, not application screenshots. Every project retains its original live link; the two existing source-repository links are retained too.

## Verification

Original asset hashes and source data are unchanged. Local assets and section links were checked. Filters, search, empty results, list view, image previews, project navigation, modal cleanup, mobile navigation and reduced motion were exercised in the browser. Embedded playback could not be confirmed in the test browser; the timed YouTube fallback was verified. All seven unique YouTube metadata endpoints and five digital project URLs responded successfully during verification.
