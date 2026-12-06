# DROP OF ART — Design System

> Project-specific design direction based on the owner's approved brief, organized using the UI/UX Pro Max workflow. This is the source of truth; do not replace brand decisions with generic defaults.

## Product and audience
- Product: premium Lebanese handmade art and gifts e-commerce.
- Catalog: gypsum vases, resin art, decorative trays, handmade gifts, home decor.
- Stack: React + Vite + Supabase.
- Languages: Arabic (RTL) and English (LTR).
- Brand: DROP OF ART / قطرة فن — by Hadeel.
- Tagline: “Every Piece Tells a Story.”

## Design direction
Luxury modern editorial / warm minimalism: calm, tactile, crafted, spacious, gallery-like. Use generous whitespace, editorial composition, thin gold rules, restrained shadows, and quiet organic shapes.
Avoid gradient washes, neon, glassmorphism, emoji icons, generic AI-looking sections, excessive motion, heavy 3D, fake social proof, and invented product content.

## Color tokens
| Token | Value | Role |
|---|---|---|
| `--color-background` | `#FAF5EC` | Warm ivory background |
| `--color-surface` | `#FFFFFF` | Cards and clean surfaces |
| `--color-sand` | `#EFE3CF` | Image stage and section contrast |
| `--color-foreground` | `#4A3B2F` | Main text / taupe |
| `--color-primary` | `#4A3B2F` | Primary actions |
| `--color-accent` | `#C9A45C` | Champagne gold decoration |
| `--color-accent-ink` | `#8A6A2B` | Higher-contrast gold text |
| `--color-muted` | `#75685A` | Secondary copy |
| `--color-border` | `rgba(138,106,43,.22)` | Warm hairline borders |

Gold is primarily decorative; do not use pale champagne gold for small text. Keep normal text contrast at WCAG AA.

## Typography
- Headings: Cormorant Garamond, 400–600.
- Latin body/UI: Inter, 400–600.
- Arabic: Tajawal, 400–700.
- Body copy should remain comfortably readable; avoid tiny labels and clipping.
- Ensure natural wrapping for Arabic and English.

## Layout and components
- Mobile-first; prevent horizontal overflow.
- Product grids: 2 columns on phones, 3 on medium screens where appropriate, 4 on desktop.
- Header: bilingual identity, restrained nav, left-to-right growing underline, accessible collapsed menu on small screens.
- Hero: editorial headline, subtle gold shimmer on emphasized words, clear CTAs, 3-photo vase composition over a sand arch.
- Marquee: continuous collection names; respect reduced-motion.
- Product cards: consistent image ratio, subtle lift (max 10px), image zoom (max 1.08), no layout shift.
- Story band: dark taupe, ivory copy, one clear CTA.
- Footer: use only real/editable social links; do not invent URLs.
- Empty categories: “New pieces coming soon”; never fabricate listings or reviews.

## Motion
- Default motion intensity: restrained (3–4/10).
- Prefer CSS keyframes and IntersectionObserver before adding dependencies.
- Hero entrance: 100ms stagger.
- Scroll reveal: opacity + translateY, one-time reveal, short stagger.
- Product hover: transform and shadow only.
- Vase float: slow independent vertical movement with small amplitude.
- Gold shimmer: slow and low contrast.
- Respect `prefers-reduced-motion` globally.
- Avoid animating width/height, heavy blur, high-frequency movement, or motion that blocks reading.

## Accessibility and interaction
- WCAG AA contrast (4.5:1 normal text; 3:1 large text and meaningful UI graphics).
- Visible `:focus-visible` states; keyboard-operable controls.
- Touch targets at least 44×44px on mobile.
- Use semantic buttons/links and meaningful alt text.
- Icon-only buttons need accessible labels; use SVG/Lucide, never emoji icons.
- Reserve image space to prevent layout shift.
- Motion must not be the only way essential information is communicated.

## Performance
- Keep the existing Vite/React structure and dependencies.
- Lazy-load below-the-fold images; use compressed responsive imagery.
- Reserve aspect ratios for images.
- Avoid adding Framer Motion unless already installed and justified.

## Non-negotiable constraints
- Preserve Supabase schema, RLS, authentication, admin dashboard, cart, checkout, order submission, and WhatsApp ordering.
- Never add sample products, reviews, testimonials, orders, or fake sales metrics.
- Keep admin logic outside storefront visual changes unless explicitly approved.
- Implement one phase at a time, run build and responsive/accessibility checks, report evidence, then stop for approval.
