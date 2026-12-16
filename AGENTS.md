# DROP OF ART — Agent Instructions

## UI/UX work
For visual design, UI implementation, responsive layout, accessibility, animation, or UX review, first read:
- `.agents/skills/ui-ux-pro-max/SKILL.md`
- `design-system/drop-of-art/MASTER.md`
- Any matching page-specific notes under `design-system/drop-of-art/pages/`

Use the bundled search engine when a Python 3 runtime is available:
`python3 .agents/skills/ui-ux-pro-max/scripts/search.py "<focused query>" --domain <domain>`
Full design-system command:
`python3 .agents/skills/ui-ux-pro-max/scripts/search.py "luxury handmade gifts gypsum resin ecommerce" --design-system -p "Drop Of Art" --motion 4 --density 3`

## Project safety constraints
- Existing React + Vite + Supabase storefront. Do not rebuild it.
- Preserve all business logic, Supabase queries/schema/RLS, authentication, admin dashboard, cart, checkout, and WhatsApp ordering.
- Do not add fake products, reviews, orders, testimonials, or analytics.
- Work in small phases. After each phase, report changed files and verified checks, then stop for approval.
- Do not introduce paid services or unnecessary dependencies.
- Keep Arabic RTL and English LTR correct; test both.


## Visual quality polish (Unslop)
For UI audits and visual polish, also read:
- `.agents/skills/unslop/SKILL.md`

Use Unslop together with UI/UX Pro Max, not instead of it. The Drop Of Art design-system master and page overrides remain authoritative. Keep the approved brand identity and preserve all storefront, admin, and Supabase behavior. Unslop changes should be scoped, tested, and reported before any broader redesign.
