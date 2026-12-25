# Drop Of Art Cloud AI Agent

The admin UI calls the Supabase Edge Function `store-ai-agent`. The model runs remotely through Google Gemini; no model is downloaded to the owner's phone or browser.

## Authorization and data boundary

- Every request validates the Supabase JWT with `auth.getUser(token)`.
- Authorization checks membership in the existing `public.owner_accounts` table by authenticated `user_id`. No owner email secret is used.
- Store reads run with the caller's JWT and existing RLS policies; there is no service-role key and no policy broadening.
- Browser-supplied `storeContext` is ignored. The server creates a minimal summary: available catalog count, low-stock count, and order counts by status for the last 30 days.
- Order reads select only `status` and `created_at`, are limited to 500 records, and never send customer names, phone numbers, email addresses, addresses, messages, raw order items, or signed media URLs to Gemini.
- The assistant is suggestions-only. It has no write, SQL, messaging, approval, or background-action capability. Chat history is held in browser memory only.
- Requests are bounded to 18 KB, 10 messages, and 2,000 characters per message. Provider calls time out after 15 seconds.

## Secrets

Add `GEMINI_API_KEY` to Supabase Edge Function secrets. Keep it server-side; never commit it or place it in browser configuration. Supabase supplies `SUPABASE_URL` and `SUPABASE_ANON_KEY` to the Edge Function runtime.

## Rate limiting limitation

The current per-owner limiter allows 12 requests per minute per running Edge Function instance. It is an in-memory best-effort guard and is not shared across instances or durable across restarts. A durable cross-instance limit requires an approved server-side rate-limit store and separate schema review; none is added here.

## Testing and deployment

Run Deno tests locally with `deno test supabase/functions/store-ai-agent` after the test suite is added. Do not point tests at production. Use a separate Supabase development project with synthetic owner and non-owner accounts. This repository's current production schema inventory is not a complete bootstrap; recover an approved development schema and policies before integration tests. Deploy the function only after review and staging verification.
