# Security notes — DROP OF ART

## Access control
- Admin access is gated by the Supabase-backed owner approval flow.
- Only the configured primary owner may approve, reject, or revoke admin access.
- Never place a Supabase service-role key, database password, SMTP password, or other server secret in frontend code, `config.js`, Git history, or GitHub Pages.
- The browser may use only the Supabase publishable/anon key; Row Level Security (RLS) and server-side functions must enforce authorization.

## Data and input handling
- Treat every browser input and uploaded file as untrusted.
- Validate data on the server/database boundary as well as in the UI.
- Render user-provided text as text, not HTML. Do not use `dangerouslySetInnerHTML` with user-controlled content.
- Keep Storage bucket policies restrictive and validate file type/size on upload. A browser-side check alone is not a security boundary.

## Hosting limitations
GitHub Pages does not provide configurable response headers for this repository. HTML meta tags cannot reliably replace HTTP response headers such as Content-Security-Policy, X-Content-Type-Options, or Strict-Transport-Security. Do not claim those headers are enabled unless the site is moved behind a host/CDN that can set and verify them.

## Verification
The GitHub Actions security workflow audits production dependencies and builds the site on pull requests and pushes to `main`. A clean dependency audit is not a full penetration test. Review Supabase RLS policies, RPC permissions, Storage policies, authentication settings, and exposed configuration separately before treating the site as security-audited.
