# DROP OF ART — by Hadeel

Arabic-first handmade gifts storefront built with React + Vite and Supabase.

## Language and interface
- Arabic customer-facing interface uses Modern Standard Arabic (الفصحى), not colloquial wording.
- English remains available through the language switcher.

## Local development
- Install dependencies with `npm install`
- Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the hosting environment.
- Run `npm run dev`; build with `npm run build`.

## Netlify
Build command: `npm run build`
Publish directory: `dist`

The admin route is `/admin`. Access is gated by Supabase Auth and a matching row in `public.owner_accounts`. Never put a service-role key in browser environment variables.

## GitHub Pages production
- Public storefront: https://hasandeeb2326-maker.github.io/dropofart/
- Owner dashboard: https://hasandeeb2326-maker.github.io/dropofart/?admin=1
- The Pages workflow builds with the `/dropofart/` base path and publishes a 404 fallback for the client-side admin route.
- Public search metadata, `robots.txt`, and `sitemap.xml` are generated from the repository.

## Customer-submitted media
- Customer review and gallery uploads are stored in the private `customer-gallery` bucket.
- The public `customer-media` Edge Function signs a short-lived URL only after it finds an approved review or gallery row.
- Owner moderation uses authenticated signed URLs; public visitors cannot directly read pending customer uploads.
- The `customer-submissions` Edge Function validates, rate-limits, and stores review/gallery submissions. Its rate-limit RPC is executable only by `service_role`.
