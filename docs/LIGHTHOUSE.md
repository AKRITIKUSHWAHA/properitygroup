# Performance & Lighthouse Audit Notes (P28)

## 1. Implemented Optimisations
- **Pre-rendered Static HTML (`frontend/scripts/prerender.mjs`):** All 23 public routes (including 5 regional location pages) ship pre-rendered HTML with unique `<title>`, `<meta name="description">`, `<link rel="canonical">`, Open Graph tags, and JSON-LD structured data for immediate First Contentful Paint and crawler indexing.
- **Route-Level Code Splitting (`frontend/src/App.jsx`):** Only `HomePage` is statically bundled for FCP; all secondary public, portal, and admin routes are lazy-loaded via `React.lazy`.
- **Font Preconnect & Preload (`frontend/index.html`):** `preconnect` to `fonts.googleapis.com` and `fonts.gstatic.com` plus `rel="preload" as="style"` for `Playfair Display` and `Plus Jakarta Sans`.
- **Hero Imagery:** `ArchitecturalHero.jsx` requests sized/compressed hero photography (`w=1100&q=75`) rather than the 1.01 MB raw `public/modern_building_facade.jpg` asset.

## 2. Production Build Chunk Summary (`vite build`)
- Main entry chunk (`index-*.js`): ~439 kB (~125 kB gzip)
- Public subpage chunks (`LocationPage`, `BuyerResourcesPage`, `SampleReportsPage`, `WhichSurveyPage`, `HomebuyerSurveyPage`, `BuildingSurveyPage`): 6–12 kB each (~2–4 kB gzip)
- Heavy PDF/admin chunks (`pdfGenerator`, `html2canvas`, `Admin*Page`, `CustomerModules`): split into async chunks and never loaded on public landing pages.

## 3. Production Lighthouse Verification
- **Note:** Full Google Lighthouse mobile (90+ target) should be executed against the live Netlify HTTPS deployment (`https://njspropertygroup.com`) after DNS cutover so CDN HTTP/2, Brotli compression, and edge caching are included in the score.
