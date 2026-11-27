# Mobile UX, Accessibility & Bundle Split Notes (P29)

## 1. Mobile & Touch Fixes Implemented
- **Input Zoom Prevention (`frontend/src/styles/global.css`):** Enforced `font-size: 16px !important` on all text/email/tel/password/number/date/select/textarea inputs below `768px` and preserved pinch-zoom (`maximum-scale=5.0`, no `user-scalable=no`).
- **Overflow & Safe-Area Insets:** Enforced `overflow-x: hidden` on `html`, `body`, `.site-wrapper`, added `.table-responsive-scroll` utility, and added `env(safe-area-inset-top)` / `env(safe-area-inset-bottom)` support for sticky headers and modal footers.
- **Touch Signature Pad (`frontend/src/pages/customer/CustomerModules.jsx`):** Added `touch-action: none` on `canvas`, `e.preventDefault()` on `touchstart`/`touchmove` to prevent page scrolling while signing, CSS-to-canvas coordinate scaling (`canvas.width / rect.width`), and PNG data URL export (`canvas.toDataURL('image/png')`).

## 2. Accessibility Fixes Implemented
- Added WCAG skip-to-content link (`#portal-main-content`) to `AppLayout.jsx` (matching `PublicLayout.jsx`).
- Verified `Modal.jsx` close button `aria-label="Close dialog"` and `Escape` key handler.
- Automated `axe-core` audit run in `frontend/tests/p29.mobile_a11y_speed.spec.mjs` asserting zero `critical` violations on key public and auth pages.

## 3. Bundle Splitting
- Converted static imports of `pdfGenerator.js` (~448 kB + `html2canvas` ~199 kB) to dynamic `import('../../utils/pdfGenerator')` in `CustomerModules.jsx`, `AdminQuotesPage.jsx`, `AdminTermsPage.jsx`, `JobDetailsPage.jsx`, and `RecordBacsPaymentModal.jsx` so PDF libraries load only when a user downloads a PDF.
