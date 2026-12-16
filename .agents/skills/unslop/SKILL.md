---
name: unslop
description: "Use when reviewing or polishing Drop Of Art storefront or admin UI to remove generic AI-looking design patterns while preserving the approved handmade-art brand, real content, and all store behavior."
license: CC-BY-4.0
metadata:
  author: "Adapted for Drop Of Art from Unslop by Damir Sokolovsky"
  upstream: "https://github.com/heydamir/unslop"
---

# Unslop — Drop Of Art

This project adaptation is based on **Unslop by Damir Sokolovsky** ([@heydamir](https://x.com/heydamir)), licensed under **CC BY 4.0**. Keep this attribution in copies and adaptations. Upstream: https://github.com/heydamir/unslop

## Purpose

Turn generic, AI-looking UI into a considered interface with a clear handmade-art character. Keep the product, real content, page structure, and useful functionality. Improve craft—not change the business.

Use this skill for storefront/admin visual audits, layout polish, component refinement, responsive fixes, and interface copy cleanup. Pair it with `.agents/skills/ui-ux-pro-max/SKILL.md` for searchable design and implementation guidance. The existing Drop Of Art design system remains the source of truth.

## Non-negotiable project context

- Brand: **DROP OF ART | قطرة فن — by Hadeel**.
- Product: Lebanese handmade gypsum, resin art, concrete décor, personalized gifts, home décor and creative pieces.
- Brand character: tactile, warm, artistic, elegant, personal, carefully made.
- Existing stack: React + Vite + Supabase.
- Languages: Arabic RTL and English LTR.
- Read `design-system/drop-of-art/MASTER.md` and relevant page overrides before making design decisions.
- Preserve the official logo, approved palette, type choices, and existing brand assets. Do not replace them with a generic trendy aesthetic.
- Do not add fake products, product images, reviews, ratings, testimonials, stock counts, orders, sales metrics, or social links.
- Never alter Supabase schema, RLS, auth, owner accounts, storage permissions, product/order data, checkout, cart, or WhatsApp ordering as part of a visual polish task.
- Do not add paid services, API keys, tracking, or unnecessary dependencies.

## Direction before edits

Write a short direction note before changing a screen:

1. **Product:** what this screen helps a customer or store owner do.
2. **Character:** two or three concrete qualities drawn from the approved brand.
3. **World:** handmade materials, studio craft, natural textures, paper, plaster, resin, and warm light.
4. **Moments:** one or two genuine product-led visual moments; use only existing, verified assets or clearly decorative brand artwork.
5. **Signature:** one restrained, repeatable detail drawn from the Drop Of Art identity.

Keep the approved brand tokens. Do not invent a new palette or redesign the logo. If the current screen already looks intentional, report that and suggest only small refinements rather than changing it for novelty.

## Audit checklist

Record each issue with its exact component or selector before editing:

- Decorative gradients, glows, glass effects, floating blobs, and excessive shadows that do not belong to the brand.
- Emoji used as icons or decoration; use the project's existing Lucide icon set where an icon is needed.
- Too many accent colors, inconsistent borders, arbitrary radii, uneven spacing, or inconsistent card sizing.
- Generic headlines, vague marketing claims, repetitive AI-sounding copy, excessive exclamation marks, and labels that say little.
- Fake urgency, fake scarcity, invented social proof, fabricated testimonials, or unverified claims.
- Product cards that obscure the real artwork, crop it poorly, or use inconsistent image ratios.
- Motion that distracts, loops without meaning, causes layout shift, or ignores reduced-motion preferences.
- Small touch targets, weak contrast, missing focus states, inaccessible icon buttons, and mobile overflow.
- Arabic/English direction bugs, punctuation errors, mirrored media controls, or mixed digit conventions.

## Ordered polish passes

Complete each pass across the relevant screen before moving to the next. Avoid broad rewrites when a focused correction is enough.

1. **Spacing:** use the existing spacing rhythm; align sibling elements and keep group spacing consistent.
2. **Color:** use the approved warm ivory, taupe, beige, sage/olive and champagne accents from the design system. Keep gold decorative or use a sufficiently dark accessible token for text.
3. **Icons:** use Lucide consistently; remove decorative emoji and unnecessary icons.
4. **Copy:** write short, specific, natural Arabic or English. Product descriptions must reflect confirmed product facts only. Keep the brand's warm voice without exaggerated sales language.
5. **Typography:** retain the approved Arabic and Latin font choices. Use hierarchy and readable line-height rather than heavy weights or tracking.
6. **Layout:** preserve the page's purpose and content order. Let real product photography carry the visual richness; avoid generic AI hero art.
7. **Details:** align radii, borders, shadows, image crops, badges, button states, and empty states.
8. **Visuals:** use authentic supplied product photography and existing brand assets. Never generate a fake product photo that could be mistaken for a real item for sale.
9. **Motion:** keep transitions restrained and purposeful; honor `prefers-reduced-motion`.

## Arabic RTL and English LTR

- Set and preserve the correct `lang` and `dir` per active locale.
- Prefer CSS logical properties such as `margin-inline`, `padding-inline`, `inset-inline`, and `text-align: start`.
- Check the full layout in both directions; do not mirror whole containers containing text.
- Mirror directional arrows only when their meaning is directional. Do not mirror product imagery, play/pause, or universal symbols.
- Keep Arabic letter spacing at zero; use the approved Arabic font with real weights.
- Use Arabic punctuation in Arabic copy (، ؛ ؟) and isolate embedded Latin names, codes, prices, and phone numbers with `<bdi>` where needed.
- Keep number formatting consistent within a screen and preserve the app's existing locale/currency behavior.

## Safe implementation workflow

1. Inspect the live screen and relevant source files before editing. If a browser preview is available, capture the original at desktop and mobile widths.
2. Read `AGENTS.md`, the design-system master file, and the relevant page override.
3. Make the smallest scoped change that addresses the audit. Do not rewrite the app or replace components wholesale.
4. Keep storefront styling changes separate from admin logic and backend changes.
5. Run `npm run build`. Run available tests and inspect both Arabic RTL and English LTR at mobile and desktop sizes.
6. Compare the result with the audit. Fix regressions, console errors, broken routes, overflow, missing assets, and reduced-motion issues.
7. Report exactly which files changed and which checks were actually run. Never claim visual or deployment verification without evidence.

## Upstream guidance

For the full original methodology and reference material, see:
- https://github.com/heydamir/unslop
- https://github.com/heydamir/unslop/blob/main/skills/unslop/SKILL.md
- https://github.com/heydamir/unslop/blob/main/skills/unslop/references/rtl.md
- https://github.com/heydamir/unslop/blob/main/skills/unslop/references/signs.md
- https://github.com/heydamir/unslop/blob/main/skills/unslop/references/tokens.md
