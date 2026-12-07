# DROP OF ART — by Hadeel

Arabic-first handmade gifts storefront built with React + Vite and Supabase.

## Local development
- Install dependencies with `npm install`
- Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the hosting environment.
- Run `npm run dev`; build with `npm run build`.

## Netlify
Build command: `npm run build`
Publish directory: `dist`

The admin route is `/admin`. Access is gated by Supabase Auth and a matching row in `public.owner_accounts`. Never put a service-role key in browser environment variables.

<!-- Trigger a fresh GitHub Pages deployment for the latest storefront update. -->
