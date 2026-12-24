# Drop Of Art Cloud AI Agent

The admin UI calls the Supabase Edge Function `store-ai-agent`. The model runs remotely through Google Gemini; no model is downloaded to the owner's phone or browser.

## Required Supabase Function Secrets

In Supabase Dashboard → Edge Functions → Secrets, add:

- `GEMINI_API_KEY`: API key from Google AI Studio. Keep it only in Supabase secrets; never put it in GitHub or the browser.
- `DROP_OF_ART_OWNER_EMAIL`: the exact email address of the store owner account used to sign in to the admin dashboard.

The function requires a valid Supabase user JWT and compares the authenticated user's email to `DROP_OF_ART_OWNER_EMAIL`. It sends only aggregate, non-personal store context from the admin UI and has no database write tools.

## Deployment

The function is deployed with JWT verification enabled. After adding the two secrets, open Admin → AI Store Agent and start a chat. The free quota and rate limits depend on Google's current AI Studio plan and model availability; usage is not unlimited.
