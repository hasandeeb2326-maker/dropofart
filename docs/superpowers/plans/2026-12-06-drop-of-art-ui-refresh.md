# Drop of Art UI Refresh Implementation Plan

> Native implementation in the existing React/Vite repository. Keep the current Supabase backend and GitHub Pages deployment.

**Goal:** Replace the dated storefront presentation with a polished, bilingual, responsive handmade-art shop that uses the exact supplied Drop of Art logo, has a persistent WhatsApp action, and preserves real database-backed products and orders.

**Architecture:** Keep React 18, Vite, lucide-react, and the current Supabase client. Add a small Arabic/English dictionary and locale state in the storefront, use the supplied logo as a static asset, and refresh CSS tokens/components without introducing paid services or a new framework.

**Tech Stack:** React 18, Vite 6, plain CSS, lucide-react, Supabase JS v2.

**Spec:** Existing user brief and supplied logo image.

## Global Constraints
- Cost must remain $0; no paid services, fonts, components, or build credits.
- Keep the existing GitHub Pages path /dropofart/ and Supabase project.
- Never invent products, photos, ratings, reviews, orders, or sales figures.
- Keep the logo artwork unchanged; preserve its aspect ratio and avoid cropping.
- The store must support Arabic RTL and English LTR.
- WhatsApp floating control stays fixed at the bottom-right of the viewport.
- Respect reduced-motion preferences and keep mobile performance fast.

## Review Focus
- Switching languages must update all storefront interface copy and direction without losing cart state.
- The real logo must remain uncropped and legible at mobile and desktop sizes.
- The floating WhatsApp action must not cover cart/checkout controls or toast messages.
- Empty database state must remain honest and must not fabricate catalog content.
- Existing checkout and owner-only admin access must remain functional.

### Task 1: Brand asset
- Add the supplied logo image as an optimized WebP asset in public/.
- Verify image dimensions, format, and file size; render with object-fit: contain.

### Task 2: Storefront bilingual behavior
- Add lang state with Arabic as the default and a visible AR/EN toggle.
- Add translations for navigation, hero, trust strip, catalog, empty states, cart, checkout, footer, and notices.
- Set document lang and dir on language changes.
- Preserve Arabic database product fields as the fallback when English product fields are absent; do not invent translations for product-specific copy.

### Task 3: Modern visual system
- Replace placeholder brand marks with the actual logo.
- Refresh hero composition, spacing, typography, product cards, catalog filters, cart drawer, and footer.
- Add restrained transitions and reveal motion, with prefers-reduced-motion support.

### Task 4: Contact and responsive behavior
- Add a fixed WhatsApp button at bottom-right using the saved editable store number.
- Add accessible labels and ensure it does not overlap mobile checkout/cart actions.
- Test 320px, 390px, 768px, and desktop breakpoints.

### Task 5: Verification and deployment
- Run npm run build.
- Inspect generated asset references and route handling.
- Verify GitHub Actions build and Pages deployment before claiming the update is live.
